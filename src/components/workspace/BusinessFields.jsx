import WorkspaceForm from '@/components/staff/WorkspaceForm';
import { saveBusinessOperation } from '@/app/actions/businessWorkspace';

const field = 'block w-full rounded border border-current/25 bg-transparent p-2';
export function BusinessForm(props) {
  return <WorkspaceForm {...props} handler={saveBusinessOperation} className="space-y-3 print:hidden" />;
}
export function Field({ name, label, type = 'text', optional = false, value, ...rest }) {
  return <label className="block text-sm">{label}<input name={name} type={type} defaultValue={value} required={!optional} className={field} {...rest} /></label>;
}
export function SelectField({ name, label, options, optional = false, value = '' }) {
  return <label className="block text-sm">{label}<select name={name} required={!optional} defaultValue={value || ''} className={field}>
    <option value="">{optional ? 'None' : 'Select'}</option>
    {options.map(([id, title]) => <option key={id} value={id}>{title}</option>)}
  </select></label>;
}
export function TextArea({ name, label }) {
  return <label className="block text-sm">{label}<textarea name={name} className={field} rows={3} /></label>;
}
export function Panel({ title, children }) {
  return <section className="rounded-lg border border-current/20 p-4 space-y-3"><h3 className="font-semibold">{title}</h3>{children}</section>;
}
