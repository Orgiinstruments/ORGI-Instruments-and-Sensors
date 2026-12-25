import Link from 'next/link';

export default function IndustryForm({ industry = {}, action, title }) {
  let capabilities = [];
  try { capabilities = JSON.parse(industry.capabilities || '[]'); } catch { /* legacy value */ }
  const field = 'w-full px-3 py-2 rounded bg-admin-elevated border border-admin-border text-sm';
  return (
    <div className="max-w-2xl space-y-6">
      <h1 className="text-2xl font-bold text-admin-heading">{title}</h1>
      <form action={action} className="space-y-4 bg-admin-surface p-6 rounded-lg border border-admin-border">
        <label className="block text-sm">Title<input name="title" required defaultValue={industry.title || ''} className={field} /></label>
        <label className="block text-sm">URL slug<input name="slug" required pattern="[a-z0-9]+(-[a-z0-9]+)*" defaultValue={industry.slug || ''} className={field} /></label>
        <label className="block text-sm">Description<textarea name="description" required rows={4} defaultValue={industry.description || ''} className={field} /></label>
        <label className="block text-sm">Capabilities, one per line<textarea name="capabilities" rows={4} defaultValue={Array.isArray(capabilities) ? capabilities.join('\n') : ''} className={field} /></label>
        <label className="block text-sm">Image path<input name="image" defaultValue={industry.image || ''} className={field} /></label>
        <label className="block text-sm">Status<select name="status" defaultValue={industry.status || 'DRAFT'} className={field}><option value="DRAFT">Draft</option><option value="PUBLISHED">Published</option></select></label>
        <div className="flex gap-3"><button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded">Save Industry</button><Link href="/admin/industries" className="px-4 py-2">Cancel</Link></div>
      </form>
    </div>
  );
}
