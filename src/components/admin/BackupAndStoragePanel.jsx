'use client';

import { useState } from 'react';
import Link from 'next/link';
import { HardDrive, Cloud, Download, Database, ExternalLink } from 'lucide-react';

export default function BackupAndStoragePanel({ storageStatus }) {
  const now = new Date();
  const defaultMonth = `${now.getUTCFullYear()}-${String(now.getUTCMonth() + 1).padStart(2, '0')}`;
  const [selectedMonth, setSelectedMonth] = useState(defaultMonth);

  return (
    <div className="bg-admin-surface p-6 rounded-lg shadow-sm border border-admin-border mt-8">
      <h2 className="text-lg font-semibold text-admin-heading mb-2 flex items-center gap-2 border-b border-admin-border pb-3">
        <Cloud size={18} className="text-blue-500" />
        Cloud Storage Split &amp; Monthly Hard-Disk Backup
      </h2>
      <p className="text-xs text-admin-muted mt-3 mb-5 leading-relaxed">
        Structured records are stored in Supabase PostgreSQL. Uploaded files are organized by month (`YYYY-MM`) into{' '}
        <strong>{storageStatus.googleDriveAccount}</strong>&apos;s 5 TB Google Drive (primary) with Supabase Storage fallback.
        Download monthly archives to your local hard disk to keep cloud storage free.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6 text-xs">
        <div className="p-3.5 rounded-md border border-admin-border bg-admin-elevated">
          <div className="flex items-center gap-2 font-semibold text-admin-heading mb-1">
            <Database size={14} className="text-emerald-400" />
            Supabase PostgreSQL
          </div>
          <span className="text-emerald-400 font-medium">Primary Structured DB</span>
        </div>

        <div className="p-3.5 rounded-md border border-admin-border bg-admin-elevated">
          <div className="flex items-center gap-2 font-semibold text-admin-heading mb-1">
            <Cloud size={14} className="text-blue-400" />
            Google Drive (5 TB)
          </div>
          <span className={storageStatus.googleDriveConfigured ? 'text-emerald-400 font-medium block' : 'text-amber-400 font-medium block'}>
            {storageStatus.googleDriveConfigured ? 'Connected (jkporgi@gmail.com)' : 'Awaiting OAuth Env Keys'}
          </span>
          <a
            href="https://drive.google.com/drive/my-drive"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-[11px] text-blue-400 hover:underline mt-2"
          >
            Open Google Drive <ExternalLink size={11} />
          </a>
        </div>

        <div className="p-3.5 rounded-md border border-admin-border bg-admin-elevated">
          <div className="flex items-center gap-2 font-semibold text-admin-heading mb-1">
            <HardDrive size={14} className="text-cyan-400" />
            Supabase Storage
          </div>
          <span className={storageStatus.supabaseStorageConfigured ? 'text-emerald-400 font-medium block' : 'text-amber-400 font-medium block'}>
            {storageStatus.supabaseStorageConfigured ? 'Connected (orgi-media / orgi-documents)' : 'Not Configured'}
          </span>
          <a
            href="https://supabase.com/dashboard/project/shjlvaakamvleieugyyr/storage/buckets"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-[11px] text-cyan-400 hover:underline mt-2"
          >
            Open Supabase Buckets <ExternalLink size={11} />
          </a>
        </div>
      </div>

      <div className="flex flex-wrap gap-3 mb-6">
        <Link
          href="/admin/media"
          className="px-3.5 py-2 rounded-md border border-admin-border bg-admin-elevated text-xs font-medium text-admin-heading hover:border-blue-500 inline-flex items-center gap-1.5"
        >
          Open Media Library <ExternalLink size={12} />
        </Link>
        <Link
          href="/admin/documents"
          className="px-3.5 py-2 rounded-md border border-admin-border bg-admin-elevated text-xs font-medium text-admin-heading hover:border-blue-500 inline-flex items-center gap-1.5"
        >
          Open Document Vault <ExternalLink size={12} />
        </Link>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-end gap-4 pt-4 border-t border-admin-border">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-admin-muted mb-1">
            Select Backup Month
          </label>
          <input
            type="month"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="border border-admin-border rounded px-3 py-2 text-sm bg-admin-surface text-admin-heading"
          />
        </div>

        <a
          href={`/api/admin/backup?month=${encodeURIComponent(selectedMonth)}`}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md inline-flex items-center gap-2 text-sm font-medium transition-colors"
        >
          <Download size={15} />
          Download Monthly Backup (.json)
        </a>

        <a
          href="/api/admin/backup?scope=all"
          className="border border-admin-border hover:bg-admin-elevated text-admin-heading px-4 py-2 rounded-md inline-flex items-center gap-2 text-sm font-medium transition-colors"
        >
          <HardDrive size={15} />
          Download Full Backup (.json)
        </a>
      </div>
    </div>
  );
}
