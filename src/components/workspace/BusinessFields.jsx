import WorkspaceForm from '@/components/staff/WorkspaceForm';
import { saveBusinessOperation } from '@/app/actions/businessWorkspace';

const field = 'block w-full rounded-md border border-admin-border bg-admin-bg px-3 py-2 text-sm text-admin-heading placeholder:text-admin-muted focus:outline-none focus:border-accent transition-colors';

export function BusinessForm(props) {
  return <WorkspaceForm {...props} handler={saveBusinessOperation} className="space-y-3 print:hidden" />;
}

export function Field({ name, label, type = 'text', optional = false, value, ...rest }) {
  return (
    <label className="block space-y-1">
      <span className="text-[11px] font-heading uppercase tracking-wider text-admin-muted">{label}</span>
      <input name={name} type={type} defaultValue={value} required={!optional} className={field} {...rest} />
    </label>
  );
}

export function SelectField({ name, label, options, optional = false, value = '' }) {
  return (
    <label className="block space-y-1">
      <span className="text-[11px] font-heading uppercase tracking-wider text-admin-muted">{label}</span>
      <select name={name} required={!optional} defaultValue={value || ''} className={field}>
        <option value="">{optional ? 'None' : 'Select'}</option>
        {options.map(([id, title]) => <option key={id} value={id}>{title}</option>)}
      </select>
    </label>
  );
}

export function TextArea({ name, label }) {
  return (
    <label className="block space-y-1">
      <span className="text-[11px] font-heading uppercase tracking-wider text-admin-muted">{label}</span>
      <textarea name={name} className={field} rows={3} />
    </label>
  );
}

export function Panel({ title, children }) {
  return (
    <section className="rounded-md border border-admin-border bg-admin-surface overflow-hidden">
      <div className="px-5 py-3 border-b border-admin-border bg-admin-bg/60">
        <h3 className="text-xs font-heading font-bold uppercase tracking-wider text-admin-heading">{title}</h3>
      </div>
      <div className="p-5 space-y-3 text-sm text-admin-text">{children}</div>
    </section>
  );
}
