import { db } from '@/lib/db';

export const metadata = { title: 'Accounting & General Ledger | ORGI ERP' };

export default async function AccountingPage() {
  const [accounts, journals] = await Promise.all([
    db.chartOfAccount.findMany({ orderBy: { code: 'asc' } }),
    db.journalEntry.findMany({
      take: 20,
      orderBy: { postingDate: 'desc' },
      include: { lines: { include: { account: true } } },
    }),
  ]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-admin-heading">Financial Accounting &amp; General Ledger</h1>
        <p className="text-admin-muted text-sm mt-1">Double-entry Chart of Accounts and immutable posted Journal Entries.</p>
      </div>

      <div className="bg-admin-surface rounded-lg border border-admin-border overflow-hidden">
        <div className="px-6 py-4 border-b border-admin-border">
          <h2 className="font-semibold text-admin-heading">Chart of Accounts ({accounts.length})</h2>
        </div>
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="bg-admin-elevated border-b border-admin-border text-xs uppercase text-admin-muted">
              <th className="py-3 px-6">Code</th>
              <th className="py-3 px-6">Account Name</th>
              <th className="py-3 px-6">Type</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-admin-border/50">
            {accounts.length === 0 ? (
              <tr><td colSpan={3} className="py-6 px-6 text-center text-admin-muted">No accounts configured yet.</td></tr>
            ) : accounts.map((a) => (
              <tr key={a.id}>
                <td className="py-3 px-6 font-medium text-admin-heading">{a.code}</td>
                <td className="py-3 px-6">{a.name}</td>
                <td className="py-3 px-6 text-admin-muted">{a.type}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="bg-admin-surface rounded-lg border border-admin-border overflow-hidden">
        <div className="px-6 py-4 border-b border-admin-border">
          <h2 className="font-semibold text-admin-heading">Recent Journal Entries ({journals.length})</h2>
        </div>
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="bg-admin-elevated border-b border-admin-border text-xs uppercase text-admin-muted">
              <th className="py-3 px-6">Entry No</th>
              <th className="py-3 px-6">Date</th>
              <th className="py-3 px-6">Narration</th>
              <th className="py-3 px-6">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-admin-border/50">
            {journals.length === 0 ? (
              <tr><td colSpan={4} className="py-6 px-6 text-center text-admin-muted">No journal entries posted yet.</td></tr>
            ) : journals.map((j) => (
              <tr key={j.id}>
                <td className="py-3 px-6 font-medium text-admin-heading">{j.entryNumber}</td>
                <td className="py-3 px-6">{new Date(j.postingDate).toLocaleDateString()}</td>
                <td className="py-3 px-6">{j.narration}</td>
                <td className="py-3 px-6"><span className="px-2 py-0.5 rounded text-xs bg-emerald-500/10 text-emerald-400">{j.status}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
