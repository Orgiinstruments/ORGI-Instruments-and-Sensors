import { db } from '@/lib/db';
import { createAutomationRule, toggleAutomationRule, runScheduledJobAction } from '@/app/actions/governance';

export const metadata = { title: 'Automation Centre | ORGI Admin' };

export default async function AutomationCentrePage() {
  const [rules, executions, jobs] = await Promise.all([
    db.automationRule.findMany({ orderBy: { createdAt: 'desc' } }),
    db.automationExecution.findMany({ take: 15, orderBy: { executedAt: 'desc' }, include: { rule: true } }),
    db.scheduledJob.findMany({ orderBy: { jobKey: 'asc' } }),
  ]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-admin-heading">Automation Rule Engine &amp; Scheduled Jobs</h1>
        <p className="text-admin-muted text-sm mt-1">Configure event/threshold rules and run durable Asia/Kolkata scheduled jobs.</p>
      </div>

      <form action={createAutomationRule} className="bg-admin-surface p-6 rounded-lg border border-admin-border grid grid-cols-1 md:grid-cols-4 gap-4">
        <input name="name" placeholder="Rule Name *" required className="px-3 py-2 rounded bg-admin-elevated border border-admin-border text-sm" />
        <select name="module" className="px-3 py-2 rounded bg-admin-elevated border border-admin-border text-sm">
          <option value="INVENTORY">Inventory</option>
          <option value="PROCUREMENT">Procurement</option>
          <option value="FINANCE">Finance</option>
          <option value="CRM">CRM</option>
          <option value="SERVICE">Service &amp; AMC</option>
        </select>
        <input name="triggerEvent" defaultValue="LOW_STOCK_DETECTED" placeholder="Trigger Event" className="px-3 py-2 rounded bg-admin-elevated border border-admin-border text-sm" />
        <select name="actionType" className="px-3 py-2 rounded bg-admin-elevated border border-admin-border text-sm">
          <option value="PREPARE_REQUISITION">Prepare Requisition (Requires Approval)</option>
          <option value="NOTIFY_ADMIN">Notify Admin</option>
          <option value="CREATE_REMINDER">Create Reminder</option>
        </select>
        <button type="submit" className="md:col-span-4 w-fit px-5 py-2 rounded bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium">
          Create Automation Rule
        </button>
      </form>

      {/* Scheduled Jobs */}
      <div className="bg-admin-surface rounded-lg border border-admin-border p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="font-semibold text-admin-heading">Scheduled Jobs (Asia/Kolkata)</h2>
          <div className="flex flex-wrap gap-2">
            <form action={runScheduledJobAction}>
              <input type="hidden" name="jobKey" value="DAILY_LOW_STOCK_CHECK" />
              <button className="px-3 py-1.5 rounded bg-blue-600 text-white text-xs font-medium">Low-Stock &amp; Auto-PR</button>
            </form>
            <form action={runScheduledJobAction}>
              <input type="hidden" name="jobKey" value="DAILY_AMC_RENEWAL_CHECK" />
              <button className="px-3 py-1.5 rounded bg-cyan-600 text-white text-xs font-medium">AMC Renewals</button>
            </form>
            <form action={runScheduledJobAction}>
              <input type="hidden" name="jobKey" value="DAILY_INVOICE_DUE_CHECK" />
              <button className="px-3 py-1.5 rounded bg-amber-600 text-white text-xs font-medium">Invoices Due</button>
            </form>
            <form action={runScheduledJobAction}>
              <input type="hidden" name="jobKey" value="DAILY_CRM_FOLLOWUP_CHECK" />
              <button className="px-3 py-1.5 rounded bg-indigo-600 text-white text-xs font-medium">CRM Follow-Ups</button>
            </form>
            <form action={runScheduledJobAction}>
              <input type="hidden" name="jobKey" value="DAILY_APPROVAL_SUMMARY" />
              <button className="px-3 py-1.5 rounded bg-emerald-600 text-white text-xs font-medium">Approval Summary</button>
            </form>
            <form action={runScheduledJobAction}>
              <input type="hidden" name="jobKey" value="AI_DAILY_EXECUTIVE_SUMMARY" />
              <button className="px-3 py-1.5 rounded bg-purple-600 text-white text-xs font-medium">AI Daily Summary</button>
            </form>
            <form action={runScheduledJobAction}>
              <input type="hidden" name="jobKey" value="WEEKLY_EXECUTIVE_REPORT" />
              <button className="px-3 py-1.5 rounded bg-pink-600 text-white text-xs font-medium">Weekly Executive Report</button>
            </form>
          </div>
        </div>
        {jobs.length === 0 ? (
          <p className="text-sm text-admin-muted">No scheduled job runs recorded yet. Click a job above to execute.</p>
        ) : (
          <div className="space-y-2 text-sm">
            {jobs.map((j) => (
              <div key={j.id} className="p-3 rounded bg-admin-elevated border border-admin-border flex justify-between">
                <div>
                  <span className="font-medium text-admin-heading">{j.jobKey}</span>
                  <p className="text-xs text-admin-muted">{j.lastSummary}</p>
                </div>
                <span className="text-xs text-emerald-400">{j.lastStatus}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Rules List */}
      <div className="bg-admin-surface rounded-lg border border-admin-border overflow-hidden">
        <div className="px-6 py-4 border-b border-admin-border font-semibold text-admin-heading">Configured Rules ({rules.length})</div>
        <div className="divide-y divide-admin-border/50">
          {rules.length === 0 ? <p className="p-6 text-sm text-admin-muted">No automation rules configured yet.</p> : rules.map((r) => (
            <div key={r.id} className="p-4 px-6 flex items-center justify-between text-sm">
              <div>
                <p className="font-medium text-admin-heading">{r.name} ({r.module})</p>
                <p className="text-xs text-admin-muted">{r.triggerEvent} → {r.actionType}</p>
              </div>
              <form action={toggleAutomationRule}>
                <input type="hidden" name="id" value={r.id} />
                <input type="hidden" name="nextActive" value={String(!r.isActive)} />
                <button className={`px-3 py-1 rounded text-xs ${r.isActive ? 'bg-emerald-600 text-white' : 'bg-gray-600 text-white'}`}>
                  {r.isActive ? 'Active' : 'Disabled'}
                </button>
              </form>
            </div>
          ))}
        </div>
      </div>

      {/* Execution History */}
      <div className="bg-admin-surface rounded-lg border border-admin-border overflow-hidden">
        <div className="px-6 py-4 border-b border-admin-border font-semibold text-admin-heading">Execution History ({executions.length})</div>
        <div className="divide-y divide-admin-border/50">
          {executions.length === 0 ? <p className="p-6 text-sm text-admin-muted">No automation executions yet.</p> : executions.map((e) => (
            <div key={e.id} className="p-4 px-6 flex items-center justify-between text-sm">
              <div>
                <p className="font-medium text-admin-heading">{e.rule?.name || e.triggerSource}</p>
                <p className="text-xs text-admin-muted">{e.proposedAction} • {new Date(e.executedAt).toLocaleString()}</p>
              </div>
              <span className="text-xs px-2 py-0.5 rounded bg-blue-500/10 text-blue-400">{e.status}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
