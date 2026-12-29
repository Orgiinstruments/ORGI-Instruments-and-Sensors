'use client';

import { useActionState, useState } from 'react';

const field = 'block w-full rounded border border-admin-border bg-admin-bg p-2 text-white';
export default function RequisitionForm({ items, action }) {
  const [lines, setLines] = useState([{ key: 0, itemId: '', quantity: '1', estimatedPrice: '0' }]);
  const [state, submit, pending] = useActionState(action, {});
  const change = (key, fieldName, value) => setLines(old => old.map(line => line.key === key ? { ...line, [fieldName]: value } : line));
  return <form action={submit} className="space-y-4 rounded-lg border border-admin-border bg-admin-surface p-5">
    <input type="hidden" name="items" value={JSON.stringify(lines)} />
    {lines.map((line, index) => <fieldset key={line.key} className="space-y-2 border border-admin-border rounded p-3">
      <legend className="px-2 text-sm">Item {index + 1}</legend>
      <label className="block text-sm">Inventory item<select required className={field} value={line.itemId} onChange={e => change(line.key, 'itemId', e.target.value)}><option value="">Select item</option>{items.map(i => <option key={i.id} value={i.id}>{i.code} - {i.name} ({i.uom})</option>)}</select></label>
      <div className="grid grid-cols-2 gap-3">
        <label className="text-sm">Quantity<input className={field} type="number" min="0.0001" step="0.0001" required value={line.quantity} onChange={e => change(line.key, 'quantity', e.target.value)} /></label>
        <label className="text-sm">Unit price (INR)<input className={field} type="number" min="0" step="0.01" required value={line.estimatedPrice} onChange={e => change(line.key, 'estimatedPrice', e.target.value)} /></label>
      </div>
      {lines.length > 1 && <button type="button" className="text-sm text-red-300" onClick={() => setLines(lines.filter(l => l.key !== line.key))}>Remove item</button>}
    </fieldset>)}
    <button type="button" className="text-accent" onClick={() => setLines([...lines, { key: Math.max(...lines.map(l => l.key)) + 1, itemId: '', quantity: '1', estimatedPrice: '0' }])}>Add item</button>
    <label className="block text-sm">Department<input name="department" defaultValue="Operations" className={field} /></label>
    <label className="block text-sm">Priority<select name="priority" defaultValue="NORMAL" className={field}>{['LOW', 'NORMAL', 'HIGH', 'URGENT'].map(p => <option key={p}>{p}</option>)}</select></label>
    <label className="block text-sm">Justification<textarea name="justification" required className={field} /></label>
    {state.error && <p role="alert" className="text-red-300">{state.error}</p>}
    <button disabled={pending} className="rounded bg-blue-600 px-4 py-2 text-white">{pending ? 'Submitting...' : 'Submit for approval'}</button>
  </form>;
}
