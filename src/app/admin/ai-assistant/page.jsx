import { db } from '@/lib/db';
import { answerBusinessQuery } from '@/lib/automation/aiAssistant';
import { submitAiProposal } from '@/app/actions/governance';

export const metadata = { title: 'AI Business Assistant | ORGI Admin' };

export default async function AiAssistantPage({ searchParams }) {
  const params = await searchParams;
  const q = params?.q?.toString() || '';
  let liveReport = {
    summary: 'Database is currently unreachable. Connect to PostgreSQL / Supabase to run live AI business analysis.',
    facts: {},
  };
  let proposals = [];
  let dbUnavailable = false;

  try {
    [liveReport, proposals] = await Promise.all([
      answerBusinessQuery(q),
      db.aiProposal.findMany({ take: 10, orderBy: { createdAt: 'desc' } }),
    ]);
  } catch {
    dbUnavailable = true;
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-admin-heading">ORGI AI Business Assistant</h1>
        <p className="text-admin-muted text-sm mt-1">Queries authorized live ORGI data. AI recommendations require Admin approval in the Approval Centre.</p>
      </div>

      {dbUnavailable && (
        <div className="p-4 rounded-lg border border-amber-500/30 bg-amber-500/10 text-amber-200 text-sm">
          Database server is currently unreachable (`aws-0-ap-southeast-2.pooler.supabase.com:5432`). Showing offline fallback state until database connectivity is restored.
        </div>
      )}

      <form method="GET" className="bg-admin-surface p-6 rounded-lg border border-admin-border flex flex-col sm:flex-row gap-3">
        <input
          name="q"
          defaultValue={q}
          placeholder="Ask about inventory, stock replenishment, payables, payments, or management summary..."
          className="flex-1 px-4 py-2 rounded bg-admin-elevated border border-admin-border text-sm"
        />
        <button type="submit" className="px-5 py-2 rounded bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium">
          Analyze Live Data
        </button>
      </form>

      <div className="flex flex-wrap gap-2">
        {[
          { label: 'Executive Summary', q: 'Generate executive summary' },
          { label: 'Inventory & Stock', q: 'Analyze inventory and low stock' },
          { label: 'Finance & Payables', q: 'Summarize supplier payables and invoices' },
          { label: 'CRM & Service', q: 'Summarize customer inquiries, quotations, and AMCs' },
        ].map((preset) => (
          <a
            key={preset.label}
            href={`/admin/ai-assistant?q=${encodeURIComponent(preset.q)}`}
            className="px-3 py-1.5 rounded-lg bg-admin-surface border border-admin-border hover:border-blue-500/50 text-xs text-admin-heading transition-colors"
          >
            {preset.label}
          </a>
        ))}
      </div>

      <div className="bg-admin-surface p-6 rounded-lg border border-admin-border space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-admin-heading">{liveReport.title}</h2>
          <span className="text-xs text-admin-muted">{liveReport.dataPeriod}</span>
        </div>
        {liveReport.aiNarrative && (
          <div className="p-4 rounded bg-emerald-500/10 border border-emerald-500/20 text-sm text-admin-heading">
            <strong className="text-emerald-400 block mb-1">AI Narrative Summary:</strong>
            {liveReport.aiNarrative}
          </div>
        )}
        <ul className="list-disc pl-5 space-y-1.5 text-sm text-admin-heading">
          {liveReport.facts.map((f, i) => <li key={i}>{f}</li>)}
        </ul>
        <div className="p-4 rounded bg-blue-500/10 border border-blue-500/20 text-sm">
          <strong className="text-blue-400">AI Recommendation:</strong> {liveReport.recommendation}
        </div>
        <form action={submitAiProposal}>
          <input type="hidden" name="prompt" value={q || 'Executive Management Summary'} />
          <button type="submit" className="px-4 py-2 rounded bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold uppercase tracking-wider">
            Submit Proposal to Approval Centre
          </button>
        </form>
      </div>

      <div className="bg-admin-surface rounded-lg border border-admin-border overflow-hidden">
        <div className="px-6 py-4 border-b border-admin-border font-semibold text-admin-heading">Recent AI Proposals ({proposals.length})</div>
        <div className="divide-y divide-admin-border/50">
          {proposals.length === 0 ? <p className="p-6 text-sm text-admin-muted">No AI proposals submitted yet.</p> : proposals.map((p) => (
            <div key={p.id} className="p-4 px-6 flex items-center justify-between text-sm">
              <div>
                <p className="font-medium text-admin-heading">{p.title}</p>
                <p className="text-xs text-admin-muted">{p.recommendedAction}</p>
              </div>
              <span className="px-2 py-0.5 rounded text-xs bg-blue-500/10 text-blue-400">{p.status}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
