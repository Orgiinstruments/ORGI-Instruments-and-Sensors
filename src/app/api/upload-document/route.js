import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { uploadFileWithCloudSplit } from '@/lib/cloudStorage';

export async function POST(req) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !['SUPER_ADMIN', 'ADMIN', 'STAFF'].includes(session.user.role)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const formData = await req.formData();
    const file = formData.get('file');
    const isPrivate = formData.get('isPrivate') === 'true';
    const category = formData.get('category') || 'GENERAL';

    if (!file) {
      return NextResponse.json({ error: 'No file received.' }, { status: 400 });
    }

    const allowedMimes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'image/jpeg',
      'image/png',
      'image/webp',
    ];
    if (!allowedMimes.includes(file.type)) {
      return NextResponse.json({ error: 'Invalid file type.' }, { status: 400 });
    }

    if (file.size > 10 * 1024 * 1024) {
      return NextResponse.json({ error: 'File too large. Maximum size is 10MB.' }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const filename = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.-]/g, '_')}`;

    const uploaded = await uploadFileWithCloudSplit({
      buffer,
      filename,
      mimeType: file.type,
      isPrivate,
    });

    const document = await db.document.create({
      data: {
        filename,
        url: uploaded.url,
        key: uploaded.key,
        mimeType: file.type,
        size: file.size,
        category,
        isPrivate,
        uploadedById: session.user.id,
      },
    });

    return NextResponse.json({
      message: 'Success',
      url: uploaded.url,
      provider: uploaded.provider,
      monthFolder: uploaded.monthFolder,
      document,
    });
  } catch (error) {
    console.error('Error uploading document:', error);
    return NextResponse.json({ error: 'Upload failed' }, { status: 500 });
  }
}
