import { db } from '@/lib/db';
import { createErpItem, createWarehouse } from '@/app/actions/erp';

export const metadata = { title: 'Item Master & Stock | ORGI ERP' };

export default async function ErpInventoryPage() {
  const [items, warehouses, stocks] = await Promise.all([
    db.erpItem.findMany({ orderBy: { createdAt: 'desc' } }),
    db.warehouse.findMany({ orderBy: { name: 'asc' } }),
    db.warehouseStock.findMany({ include: { item: true, warehouse: true } }),
  ]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-admin-heading">Item Master &amp; Warehouse Stock</h1>
        <p className="text-admin-muted text-sm mt-1">Manage instruments, sensors, raw materials, and warehouse balances.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <form action={createErpItem} className="bg-admin-surface p-6 rounded-lg border border-admin-border space-y-3">
          <h2 className="font-semibold text-admin-heading text-sm">Add ERP Item</h2>
          <div className="grid grid-cols-2 gap-3">
            <input name="code" placeholder="Item Code (e.g. ITM-001)" required className="px-3 py-2 rounded bg-admin-elevated border border-admin-border text-sm" />
            <input name="name" placeholder="Item Name *" required className="px-3 py-2 rounded bg-admin-elevated border border-admin-border text-sm" />
            <select name="category" className="px-3 py-2 rounded bg-admin-elevated border border-admin-border text-sm">
              <option value="INSTRUMENT">Instrument</option>
              <option value="SENSOR">Sensor</option>
              <option value="COMPONENT">Component</option>
              <option value="RAW_MATERIAL">Raw Material</option>
              <option value="SPARE_PART">Spare Part</option>
              <option value="CONSUMABLE">Consumable</option>
            </select>
            <input name="uom" defaultValue="NOS" placeholder="UOM" className="px-3 py-2 rounded bg-admin-elevated border border-admin-border text-sm" />
            <input name="hsnSac" placeholder="HSN/SAC" className="px-3 py-2 rounded bg-admin-elevated border border-admin-border text-sm" />
            <input name="gstRate" type="number" step="0.01" defaultValue="18" placeholder="GST %" className="px-3 py-2 rounded bg-admin-elevated border border-admin-border text-sm" />
          </div>
          <button type="submit" className="px-4 py-2 rounded bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium">Add Item</button>
        </form>

        <form action={createWarehouse} className="bg-admin-surface p-6 rounded-lg border border-admin-border space-y-3">
          <h2 className="font-semibold text-admin-heading text-sm">Add Warehouse</h2>
          <div className="grid grid-cols-2 gap-3">
            <input name="code" placeholder="Warehouse Code (e.g. WH-CHN)" required className="px-3 py-2 rounded bg-admin-elevated border border-admin-border text-sm" />
            <input name="name" placeholder="Warehouse Name *" required className="px-3 py-2 rounded bg-admin-elevated border border-admin-border text-sm" />
            <input name="address" placeholder="Address" className="col-span-2 px-3 py-2 rounded bg-admin-elevated border border-admin-border text-sm" />
          </div>
          <button type="submit" className="px-4 py-2 rounded bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium">Add Warehouse</button>
        </form>
      </div>

      <div className="bg-admin-surface rounded-lg border border-admin-border overflow-hidden">
        <div className="px-6 py-4 border-b border-admin-border">
          <h2 className="font-semibold text-admin-heading">Current Warehouse Stock ({warehouses.length} Warehouses, {items.length} Items)</h2>
        </div>
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="bg-admin-elevated border-b border-admin-border text-xs uppercase text-admin-muted">
              <th className="py-3 px-6">Warehouse</th>
              <th className="py-3 px-6">Item</th>
              <th className="py-3 px-6 text-right">Quantity</th>
              <th className="py-3 px-6 text-right">Avg Cost</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-admin-border/50">
            {stocks.length === 0 ? (
              <tr><td colSpan={4} className="py-6 px-6 text-center text-admin-muted">No warehouse stock recorded yet.</td></tr>
            ) : stocks.map((s) => (
              <tr key={s.id}>
                <td className="py-3 px-6">{s.warehouse?.name}</td>
                <td className="py-3 px-6 font-medium text-admin-heading">{s.item?.code} — {s.item?.name}</td>
                <td className="py-3 px-6 text-right">{Number(s.quantity)} {s.item?.uom}</td>
                <td className="py-3 px-6 text-right">₹{Number(s.avgCost).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
