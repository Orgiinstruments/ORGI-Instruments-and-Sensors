"use client";

import { useState } from 'react';
import { Upload, Trash2, Copy, FileIcon, ImageIcon, CheckCircle, ExternalLink, Cloud, HardDrive } from 'lucide-react';
import { getStorageInfo, getAdminFileOpenUrl } from '@/lib/storageMeta';

export default function MediaLibrary({ initialMedia }) {
  const [mediaList, setMediaList] = useState(initialMedia);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [copiedUrl, setCopiedUrl] = useState('');

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      setUploadError('File exceeds 5MB limit.');
      return;
    }

    setIsUploading(true);
    setUploadError('');

    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      if (!res.ok) {
        throw new Error('Upload failed');
      }

      const data = await res.json();
      if (data.media) {
        setMediaList([data.media, ...mediaList]);
      }
    } catch {
      setUploadError('Failed to upload file.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleCopy = (url) => {
    navigator.clipboard.writeText(url);
    setCopiedUrl(url);
    setTimeout(() => setCopiedUrl(''), 2000);
  };

  const handleDelete = async (_id) => {
    if (!confirm('Delete this file? This action cannot be undone and may break links on your site.')) return;
    alert('File deletion is restricted in the current storage configuration.');
  };

  return (
    <div className="bg-admin-surface/[0.02] border border-white/5 p-8 rounded-lg">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-8 border-b border-white/10 pb-4">
        <div>
          <h2 className="text-xl font-heading font-light text-white">
            Media Library
          </h2>
          <p className="text-secondary text-xs mt-1">
            View storage location (Google Drive, Supabase Storage, or Local Disk) and open saved files directly.
          </p>
        </div>
        <div>
          <input
            type="file"
            id="file-upload"
            className="hidden"
            accept="image/*,application/pdf"
            onChange={handleUpload}
            disabled={isUploading}
          />
          <label
            htmlFor="file-upload"
            className={`inline-flex items-center gap-2 bg-accent text-white px-4 py-2 rounded-lg text-sm font-heading tracking-widest uppercase hover:bg-admin-surface hover:text-admin-heading transition-colors cursor-pointer ${isUploading ? 'opacity-50 cursor-wait' : ''}`}
          >
            <Upload size={16} /> {isUploading ? 'Uploading...' : 'Upload File'}
          </label>
        </div>
      </div>

      {uploadError && (
        <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-lg text-sm text-red-200">
          {uploadError}
        </div>
      )}

      {mediaList.length === 0 ? (
        <div className="text-center py-20 border border-dashed border-white/10 rounded-xl">
          <ImageIcon className="w-12 h-12 text-secondary mx-auto mb-4 opacity-50" />
          <p className="text-secondary font-light">No media files uploaded yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {mediaList.map((media) => {
            const storage = getStorageInfo(media.key, media.url);
            const openHref = getAdminFileOpenUrl('media', media.id);
            const canPreviewImg = media.mimeType?.startsWith('image/') && !storage.isExternalViewer;

            return (
              <div key={media.id} className="group bg-black/40 border border-white/5 rounded-xl overflow-hidden hover:border-white/20 transition-all duration-300 flex flex-col">
                <div className="relative aspect-video bg-admin-surface/[0.02] flex items-center justify-center p-4">
                  {canPreviewImg ? (
                    <img src={media.url} alt={media.alt || media.filename} className="max-h-full max-w-full object-contain" />
                  ) : (
                    <FileIcon className="w-14 h-14 text-secondary" />
                  )}

                  {/* Hover overlay */}
                  <div className="absolute inset-0 bg-black/80 flex items-center justify-center gap-3 opacity-0 group-hover:opacity-100 transition-opacity">
                    <a
                      href={openHref}
                      target="_blank"
                      rel="noreferrer"
                      className="p-2 bg-blue-600/80 hover:bg-blue-600 rounded-full text-white transition-colors"
                      title="Open Saved File"
                    >
                      <ExternalLink size={18} />
                    </a>
                    <button
                      onClick={() => handleCopy(media.url)}
                      className="p-2 bg-admin-surface/10 hover:bg-admin-surface/20 rounded-full text-white transition-colors"
                      title="Copy URL"
                    >
                      {copiedUrl === media.url ? <CheckCircle size={18} className="text-emerald-400" /> : <Copy size={18} />}
                    </button>
                    <button
                      onClick={() => handleDelete(media.id)}
                      className="p-2 bg-red-500/20 hover:bg-red-500/40 rounded-full text-red-400 transition-colors"
                      title="Delete"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>

                <div className="p-3.5 border-t border-white/5 flex flex-col gap-2 flex-1 justify-between">
                  <div>
                    <p className="text-xs text-white truncate mb-1.5" title={media.filename}>{media.filename}</p>
                    <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full border text-[10px] font-medium ${storage.badgeClass}`}>
                      {storage.provider === 'local' ? <HardDrive size={11} /> : <Cloud size={11} />}
                      {storage.label}
                    </span>
                    <p className="text-[10px] text-secondary truncate mt-1" title={storage.location}>
                      {storage.location}
                    </p>
                  </div>

                  <div className="pt-2 border-t border-white/5 flex items-center justify-between text-[10px] text-secondary font-mono">
                    <span>{(media.size / 1024).toFixed(1)} KB</span>
                    <a
                      href={openHref}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-blue-400 hover:text-blue-300 font-sans font-medium"
                    >
                      Open <ExternalLink size={11} />
                    </a>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
