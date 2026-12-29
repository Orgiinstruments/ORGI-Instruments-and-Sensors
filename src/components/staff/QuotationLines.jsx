'use client';

import { useState } from 'react';
const field = 'block w-full rounded border border-admin-border bg-admin-bg p-2 text-white';
export default function QuotationLines({ initial, taxRate, discount }) {
  const [lines, setLines] = useState(initial.map((x, i) => ({ ...x, key: i })));
  const change = (key, fieldName, value) => setLines(old => old.map(x => x.key === key ? { ...x, [fieldName]: value } : x));
  return <div className="space-y-3">
    <input type="hidden" name="items" value={JSON.stringify(lines)} />
    {lines.map((line, index) => <fieldset key={line.key} className="space-y-2 rounded border border-admin-border p-3">
      <legend>Line {index + 1}</legend>
      <label className="text-sm">Description<input required className={field} value={line.description} onChange={e => change(line.key, 'description', e.target.value)} /></label>
      <div className="grid grid-cols-2 gap-2"><label className="text-sm">Quantity<input required type="number" min="1" step="1" className={field} value={line.quantity} onChange={e => change(line.key, 'quantity', e.target.value)} /></label>
        <label className="text-sm">Unit price<input required type="number" min="0.01" step="0.01" className={field} value={line.unitPrice} onChange={e => change(line.key, 'unitPrice', e.target.value)} /></label></div>
      {lines.length > 1 && <button type="button" className="text-red-300" onClick={() => setLines(lines.filter(x => x.key !== line.key))}>Remove</button>}
    </fieldset>)}
    <button type="button" className="text-accent" onClick={() => setLines([...lines, { key: Math.max(...lines.map(x => x.key)) + 1, description: '', quantity: 1, unitPrice: 0 }])}>Add line</button>
    <label className="block text-sm">Tax rate (%)<input name="taxRate" type="number" min="0" max="100" step="0.01" required defaultValue={taxRate} className={field} /></label>
    <label className="block text-sm">Discount (INR)<input name="discount" type="number" min="0" step="0.01" required defaultValue={discount} className={field} /></label>
  </div>;
}
