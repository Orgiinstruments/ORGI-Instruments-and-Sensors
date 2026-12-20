import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { db } from '@/lib/db';
import { readFile } from 'fs/promises';
import path from 'path';

export async function GET(req) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || !['SUPER_ADMIN', 'ADMIN', 'STAFF'].includes(session.user.role)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const kind = searchParams.get('kind');
    const id = searchParams.get('id');

    if (!id || (kind !== 'media' && kind !== 'document')) {
      return NextResponse.json({ error: 'Invalid file request' }, { status: 400 });
    }

    const record = kind === 'media'
      ? await db.media.findUnique({ where: { id } })
      : await db.document.findUnique({ where: { id } });

    if (!record) {
      return NextResponse.json({ error: 'File not found' }, { status: 404 });
    }

    const key = record.key || '';
    const url = record.url || '';

    // 1. Google Drive stored file — redirect directly to Drive view link
    if (key.startsWith('gdrive:') || url.includes('drive.google.com')) {
      const fileId = key.includes('/') ? key.split('/').pop() : '';
      const target = url.startsWith('https://')
        ? url
        : `https://drive.google.com/file/d/${fileId}/view`;
      return NextResponse.redirect(target);
    }

    // 2. Supabase Storage stored file — generate signed URL for private buckets
    if (key.startsWith('supabase:')) {
      const rest = key.slice('supabase:'.length);
      const slashIdx = rest.indexOf('/');
      const bucket = slashIdx > -1 ? rest.slice(0, slashIdx) : '';
      const objectPath = slashIdx > -1 ? rest.slice(slashIdx + 1) : '';
      const baseUrl = (process.env.SUPABASE_URL || '').replace(/\/$/, '');
      const secretKey = process.env.SUPABASE_SECRET_KEY || '';

      if (bucket && objectPath && baseUrl && secretKey) {
        const signRes = await fetch(
          `${baseUrl}/storage/v1/object/sign/${bucket}/${objectPath}`,
          {
            method: 'POST',
            headers: {
              apikey: secretKey,
              Authorization: `Bearer ${secretKey}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ expiresIn: 900 }), // 15 minutes
          }
        );

        if (signRes.ok) {
          const signed = await signRes.json();
          if (signed?.signedURL) {
            return NextResponse.redirect(`${baseUrl}/storage/v1${signed.signedURL}`);
          }
        }
      }

      if (url.startsWith('https://')) {
        return NextResponse.redirect(url);
      }
    }

    // 3. Local public upload
    if (url.startsWith('/uploads/')) {
      return NextResponse.redirect(new URL(url, req.url));
    }

    // 4. Local private upload (served securely after auth check)
    const safeName = path.basename(record.filename || key);
    const localPrivatePath = path.join(/*turbopackIgnore: true*/ process.cwd(), 'private_uploads', safeName);
    const data = await readFile(localPrivatePath);
    return new NextResponse(data, {
      status: 200,
      headers: {
        'Content-Type': record.mimeType || 'application/octet-stream',
        'Content-Disposition': `inline; filename="${safeName}"`,
      },
    });
  } catch (error) {
    console.error('Error opening saved file:', error);
    return NextResponse.json({ error: 'Unable to open file' }, { status: 404 });
  }
}
