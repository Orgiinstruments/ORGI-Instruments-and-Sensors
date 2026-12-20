import { db } from '@/lib/db';
import MediaLibrary from './MediaLibrary';

export const metadata = {
  title: 'Media Library | Admin',
};

export default async function AdminMediaPage() {
  let mediaFiles;
  try {
    mediaFiles = await db.media.findMany({
      orderBy: { createdAt: 'desc' }
    });
  } catch {
    mediaFiles = [];
  }

  return (
    <div>
      <MediaLibrary initialMedia={mediaFiles} />
    </div>
  );
}
