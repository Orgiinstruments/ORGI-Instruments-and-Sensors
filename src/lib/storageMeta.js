/**
 * Client-safe helper to identify where a Media or Document record is stored
 * and build a direct Admin Panel open URL (works for Google Drive, Supabase Storage, and local disk).
 */
export function getStorageInfo(key = '', url = '') {
  const safeKey = typeof key === 'string' ? key : '';
  const safeUrl = typeof url === 'string' ? url : '';

  if (safeKey.startsWith('gdrive:') || safeUrl.includes('drive.google.com')) {
    const rest = safeKey.startsWith('gdrive:') ? safeKey.slice('gdrive:'.length) : '';
    const monthFolder = rest.includes('/') ? rest.split('/')[0] : '';
    return {
      provider: 'google_drive',
      label: 'Google Drive',
      location: monthFolder ? `ORGI-ERP-Files / ${monthFolder}` : 'ORGI-ERP-Files',
      badgeClass: 'bg-blue-500/15 text-blue-300 border-blue-500/30',
      isExternalViewer: true,
    };
  }

  if (safeKey.startsWith('supabase:') || safeUrl.includes('.supabase.co/storage/')) {
    const rest = safeKey.startsWith('supabase:') ? safeKey.slice('supabase:'.length) : '';
    return {
      provider: 'supabase_storage',
      label: 'Supabase Storage',
      location: rest || 'Supabase Bucket',
      badgeClass: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
      isExternalViewer: false,
    };
  }

  return {
    provider: 'local',
    label: 'Local Disk',
    location: safeUrl || safeKey || 'Local Upload',
    badgeClass: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    isExternalViewer: false,
  };
}

export function getAdminFileOpenUrl(kind, id) {
  return `/api/admin/files/open?kind=${encodeURIComponent(kind)}&id=${encodeURIComponent(id)}`;
}
