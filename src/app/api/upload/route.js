import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { uploadFileWithCloudSplit } from '@/lib/cloudStorage';
import { validateUploadedFile } from '@/lib/fileValidation';
import { checkRateLimit } from '@/lib/rateLimit';

export async function POST(req) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== 'ADMIN' || session.user.email?.toLowerCase() !== 'jkporgi@gmail.com') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (!checkRateLimit(`upload:${session.user.id}`, 20, 60 * 1000)) {
      return NextResponse.json({ error: 'Too many uploads. Please wait a moment.' }, { status: 429 });
    }

    const formData = await req.formData();
    const file = formData.get('file');

    if (!file) {
      return NextResponse.json({ error: 'No file received.' }, { status: 400 });
    }

    const allowedMimes = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json({ error: 'File too large. Maximum size is 5MB.' }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const validation = validateUploadedFile(file.name, file.type, buffer, allowedMimes);
    if (!validation.ok) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }
    const filename = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.-]/g, '_')}`;

    const uploaded = await uploadFileWithCloudSplit({
      buffer,
      filename,
      mimeType: file.type,
      isPrivate: false,
    });

    const media = await db.media.create({
      data: {
        filename,
        url: uploaded.url,
        key: uploaded.key,
        mimeType: file.type,
        size: file.size,
        alt: file.name,
      },
    });

    return NextResponse.json({
      message: 'Success',
      url: uploaded.url,
      provider: uploaded.provider,
      monthFolder: uploaded.monthFolder,
      media,
    });
  } catch (error) {
    console.error('Error uploading file:', error);
    return NextResponse.json({ error: 'Upload failed' }, { status: 500 });
  }
}
