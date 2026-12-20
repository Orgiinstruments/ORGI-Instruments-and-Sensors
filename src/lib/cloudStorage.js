import { google } from 'googleapis';
import { Readable } from 'stream';
import { writeFile, mkdir } from 'fs/promises';
import path from 'path';

function getMonthFolderName(date = new Date()) {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
}

export function getCloudStorageStatus() {
  const googleDriveConfigured = Boolean(
    process.env.GOOGLE_DRIVE_CLIENT_ID &&
    process.env.GOOGLE_DRIVE_CLIENT_SECRET &&
    process.env.GOOGLE_DRIVE_REFRESH_TOKEN
  );
  const supabaseStorageConfigured = Boolean(
    process.env.SUPABASE_URL &&
    process.env.SUPABASE_SECRET_KEY
  );
  return {
    googleDriveConfigured,
    supabaseStorageConfigured,
    googleDriveAccount: 'jkporgi@gmail.com',
  };
}

async function getOrCreateDriveSubfolder(drive, parentId, folderName) {
  const qParts = [
    `name='${folderName.replace(/'/g, "\\'")}'`,
    `mimeType='application/vnd.google-apps.folder'`,
    `trashed=false`,
  ];
  if (parentId) qParts.push(`'${parentId}' in parents`);

  const list = await drive.files.list({
    q: qParts.join(' and '),
    fields: 'files(id, name)',
    spaces: 'drive',
  });

  if (list.data.files && list.data.files.length > 0) {
    return list.data.files[0].id;
  }

  const created = await drive.files.create({
    requestBody: {
      name: folderName,
      mimeType: 'application/vnd.google-apps.folder',
      ...(parentId ? { parents: [parentId] } : {}),
    },
    fields: 'id',
  });
  return created.data.id;
}

async function resolveDriveRootFolder(drive, configuredFolderId) {
  if (configuredFolderId) {
    try {
      const existing = await drive.files.get({
        fileId: configuredFolderId,
        fields: 'id, trashed',
      });
      if (existing?.data?.id && !existing.data.trashed) {
        return existing.data.id;
      }
    } catch {
      // With drive.file scope, manually created folders may not be visible to this app.
      // Fall through to an app-owned ORGI-ERP-Files folder.
    }
  }
  return getOrCreateDriveSubfolder(drive, null, 'ORGI-ERP-Files');
}

export async function uploadToGoogleDrive({ buffer, filename, mimeType, isPrivate = false }) {
  const oauth2Client = new google.auth.OAuth2(
    process.env.GOOGLE_DRIVE_CLIENT_ID,
    process.env.GOOGLE_DRIVE_CLIENT_SECRET
  );
  oauth2Client.setCredentials({
    refresh_token: process.env.GOOGLE_DRIVE_REFRESH_TOKEN,
  });

  const drive = google.drive({ version: 'v3', auth: oauth2Client });
  const rootFolderId = await resolveDriveRootFolder(drive, process.env.GOOGLE_DRIVE_FOLDER_ID || null);
  const monthFolder = getMonthFolderName();
  const targetFolderId = await getOrCreateDriveSubfolder(drive, rootFolderId, monthFolder);

  const created = await drive.files.create({
    requestBody: {
      name: filename,
      ...(targetFolderId ? { parents: [targetFolderId] } : {}),
    },
    media: {
      mimeType,
      body: Readable.from(buffer),
    },
    fields: 'id, webViewLink, webContentLink',
  });

  const fileId = created.data.id;

  if (!isPrivate) {
    try {
      await drive.permissions.create({
        fileId,
        requestBody: { role: 'reader', type: 'anyone' },
      });
    } catch {
      // Permission sharing may be restricted; keep private link
    }
  }

  return {
    provider: 'google_drive',
    key: `gdrive:${monthFolder}/${fileId}`,
    url: created.data.webViewLink || `https://drive.google.com/file/d/${fileId}/view`,
    fileId,
    monthFolder,
  };
}

export async function uploadToSupabaseStorage({ buffer, filename, mimeType, isPrivate = false }) {
  const baseUrl = process.env.SUPABASE_URL.replace(/\/$/, '');
  const secretKey = process.env.SUPABASE_SECRET_KEY;
  const bucket = isPrivate
    ? (process.env.SUPABASE_PRIVATE_BUCKET || 'orgi-documents')
    : (process.env.SUPABASE_PUBLIC_BUCKET || 'orgi-media');
  const monthFolder = getMonthFolderName();
  const objectPath = `${monthFolder}/${filename}`;

  // Ensure bucket exists (idempotent; ignore 409 already exists)
  await fetch(`${baseUrl}/storage/v1/bucket`, {
    method: 'POST',
    headers: {
      apikey: secretKey,
      Authorization: `Bearer ${secretKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ id: bucket, name: bucket, public: !isPrivate }),
  }).catch(() => null);

  const uploadRes = await fetch(`${baseUrl}/storage/v1/object/${bucket}/${objectPath}`, {
    method: 'POST',
    headers: {
      apikey: secretKey,
      Authorization: `Bearer ${secretKey}`,
      'Content-Type': mimeType,
      'x-upsert': 'true',
    },
    body: buffer,
  });

  if (!uploadRes.ok) {
    const errText = await uploadRes.text();
    throw new Error(`Supabase Storage upload failed (${uploadRes.status}): ${errText}`);
  }

  const publicUrl = isPrivate
    ? `${baseUrl}/storage/v1/object/authenticated/${bucket}/${objectPath}`
    : `${baseUrl}/storage/v1/object/public/${bucket}/${objectPath}`;

  return {
    provider: 'supabase_storage',
    key: `supabase:${bucket}/${objectPath}`,
    url: publicUrl,
    monthFolder,
  };
}

export async function uploadFileWithCloudSplit({ buffer, filename, mimeType, isPrivate = false }) {
  const status = getCloudStorageStatus();

  if (status.googleDriveConfigured) {
    try {
      return await uploadToGoogleDrive({ buffer, filename, mimeType, isPrivate });
    } catch (err) {
      console.error('Google Drive upload failed, falling back:', err.message);
    }
  }

  if (status.supabaseStorageConfigured) {
    try {
      return await uploadToSupabaseStorage({ buffer, filename, mimeType, isPrivate });
    } catch (err) {
      console.error('Supabase Storage upload failed, falling back:', err.message);
    }
  }

  // Local disk fallback for offline development
  const folder = isPrivate ? 'private_uploads' : path.join('public', 'uploads');
  const uploadDir = path.join(process.cwd(), folder);
  await mkdir(uploadDir, { recursive: true });
  await writeFile(path.join(uploadDir, filename), buffer);

  return {
    provider: 'local',
    key: filename,
    url: isPrivate ? `/api/documents/${filename}` : `/uploads/${filename}`,
    monthFolder: getMonthFolderName(),
  };
}
