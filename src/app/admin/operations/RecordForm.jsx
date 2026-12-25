import Link from 'next/link';

export default function RecordForm({ title, action, back, fields, customers }) {
  const fieldClass = 'w-full px-3 py-2 rounded bg-admin-elevated border border-admin-border text-sm';
  return (
    <div className="max-w-2xl space-y-6">
      <h1 className="text-2xl font-bold text-admin-heading">{title}</h1>
      <form action={action} className="space-y-4 bg-admin-surface p-6 rounded-lg border border-admin-border">
        {customers && <label className="block text-sm">Customer<select name="customerId" required className={fieldClass} defaultValue=""><option value="">Select customer</option>{customers.map(c => <option key={c.id} value={c.id}>{c.companyName} · {c.contactPerson}</option>)}</select></label>}
        {fields.map(field => <label key={field.name} className="block text-sm">{field.label}{field.options ? (
          <select name={field.name} className={fieldClass}>{field.options.map(option => <option key={option} value={option}>{option}</option>)}</select>
        ) : <input name={field.name} type={field.type || 'text'} required={field.required} min={field.min} className={fieldClass} />}</label>)}
        <div className="flex gap-3"><button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded">Save</button><Link href={back} className="px-4 py-2">Cancel</Link></div>
      </form>
    </div>
  );
}
