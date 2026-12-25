'use server';

import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { requireOwnerAdmin } from '@/lib/authGuard';
import { db } from '@/lib/db';
import { revalidatePath } from 'next/cache';

const adminOperations = ['schedule-order', 'add-checklist', 'add-document', 'calibration', 'stock-count', 'post-count'];
function text(form, key, max = 2000, optional = false) {
  const value = String(form.get(key) || '').trim();
  if ((!optional && !value) || value.length > max) throw new Error(`Enter a valid ${key}.`);
  return value;
}
function day(form, key) {
  const value = text(form, key, 10);
  const result = new Date(value + 'T00:00:00+05:30');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || Number.isNaN(result.getTime())) throw new Error(`Enter a valid ${key}.`);
  return result;
}
function link(form, key, optional = false) {
  const value = text(form, key, 2000, optional);
  if (value && !/^https?:\/\/\S+$/i.test(value)) throw new Error('Enter a valid document URL.');
  return value || null;
}
export async function saveBusinessOperation(_previous, form) {
  const operation = String(form.get('operation') || '');
  const session = adminOperations.includes(operation) ? await requireOwnerAdmin() : await getServerSession(authOptions);
  const userId = session?.user?.id;
  if (!userId) return { error: 'Please sign in again.' };
  let next;
  try {
    if (operation === 'schedule-order') {
      const id = text(form, 'id'), assignedToId = text(form, 'technician');
      const [order, technician] = await Promise.all([
        db.workOrder.findUnique({ where: { id } }), db.user.findUnique({ where: { id: assignedToId } }),
      ]);
      if (!order || !technician || !['STAFF', 'TECHNICIAN', 'ADMIN'].includes(technician.role)) throw new Error('Select an existing order and staff member.');
      if (['COMPLETED', 'CLOSED'].includes(order.status)) throw new Error('This work order is complete.');
      await db.workOrder.update({ where: { id }, data: { assignedToId, scheduledDate: day(form, 'date'), status: order.status === 'SCHEDULED' ? 'ASSIGNED' : order.status } });
      next = '/admin/business/schedule';
    } else if (operation === 'add-checklist') {
      const workOrderId = text(form, 'id');
      if (!await db.workOrder.findUnique({ where: { id: workOrderId } })) throw new Error('Work order not found.');
      const priority = text(form, 'priority');
      if (!['LOW', 'NORMAL', 'HIGH', 'URGENT'].includes(priority)) throw new Error('Invalid priority.');
      await db.workChecklistItem.create({ data: { workOrderId, title: text(form, 'title', 300), priority, dueAt: form.get('date') ? day(form, 'date') : null } });
      next = '/admin/business/schedule';
    } else if (operation === 'complete-checklist') {
      const id = text(form, 'id');
      const item = await db.workChecklistItem.findUnique({ where: { id } });
      if (!item || !await db.workOrder.findFirst({ where: { id: item.workOrderId, assignedToId: userId } })) throw new Error('Assigned checklist item not found.');
      await db.workChecklistItem.update({ where: { id }, data: { completedAt: new Date(), completedById: userId } });
      next = '/staff/schedule';
    } else if (operation === 'add-document') {
      const assignedToId = text(form, 'technician', 100, true) || null;
      const customerId = text(form, 'customerId', 100, true) || null;
      const workOrderId = text(form, 'workOrderId', 100, true) || null;
      if (assignedToId && !await db.user.findUnique({ where: { id: assignedToId } })) throw new Error('Staff member not found.');
      if (customerId && !await db.customer.findUnique({ where: { id: customerId } })) throw new Error('Customer not found.');
      if (workOrderId && !await db.workOrder.findUnique({ where: { id: workOrderId } })) throw new Error('Work order not found.');
      await db.workspaceDocument.create({ data: { title: text(form, 'title', 300), url: link(form, 'url'), category: text(form, 'category', 50), assignedToId, customerId, workOrderId, createdById: userId } });
      next = '/admin/business/documents';
    } else if (operation === 'calibration') {
      const equipmentId = text(form, 'equipmentId');
      if (!await db.equipment.findUnique({ where: { id: equipmentId } })) throw new Error('Equipment not found.');
      const performedAt = day(form, 'performedAt'), dueAt = day(form, 'dueAt');
      if (dueAt < performedAt) throw new Error('Due date must follow the calibration date.');
      await db.calibrationRecord.create({ data: { equipmentId, performedAt, dueAt, certificateUrl: link(form, 'certificateUrl', true), notes: text(form, 'notes', 2000, true) || null, recordedById: userId } });
      next = '/admin/business/calibration';
    } else if (operation === 'stock-count') {
      const itemId = text(form, 'itemId'), warehouseId = text(form, 'warehouseId');
      const countedQty = Number(form.get('quantity'));
      if (!Number.isFinite(countedQty) || countedQty < 0 || countedQty > 9999999999) throw new Error('Enter a valid counted quantity.');
      const stock = await db.warehouseStock.findUnique({ where: { warehouseId_itemId: { warehouseId, itemId } } });
      if (!stock) throw new Error('No stock record exists for this item and warehouse.');
      await db.stockCount.create({ data: { itemId, warehouseId, expectedQty: stock.quantity, countedQty, notes: text(form, 'notes', 2000, true) || null, recordedById: userId } });
      next = '/admin/business/inventory';
    } else if (operation === 'post-count') {
      const id = text(form, 'id');
      await db.$transaction(async tx => {
        const count = await tx.stockCount.findUnique({ where: { id } });
        if (!count || count.status !== 'PENDING_REVIEW') throw new Error('Count is no longer pending.');
        const delta = Math.round((Number(count.countedQty) - Number(count.expectedQty)) * 10000) / 10000;
        const stock = await tx.warehouseStock.findUnique({ where: { warehouseId_itemId: { warehouseId: count.warehouseId, itemId: count.itemId } } });
        if (!stock || Number(stock.quantity) !== Number(count.expectedQty)) throw new Error('Stock changed since the count. Record a new count.');
        if (Number(count.countedQty) < Number(stock.reservedQty)) throw new Error('Count is below reserved stock.');
        const changed = await tx.warehouseStock.updateMany({ where: { id: stock.id, quantity: count.expectedQty }, data: { quantity: count.countedQty } });
        const posted = await tx.stockCount.updateMany({ where: { id, status: 'PENDING_REVIEW' }, data: { status: 'POSTED', postedById: userId, postedAt: new Date() } });
        if (!changed.count || !posted.count) throw new Error('Stock or count changed. Refresh and review again.');
        if (delta) await tx.erpStockMovement.create({ data: { warehouseId: count.warehouseId, itemId: count.itemId, type: delta > 0 ? 'ADJUSTMENT_IN' : 'ADJUSTMENT_OUT', quantity: Math.abs(delta), unitCost: stock.avgCost, referenceType: 'STOCK_COUNT', referenceId: id, notes: count.notes, createdById: userId } });
      });
      next = '/admin/business/inventory';
    } else throw new Error('Unknown operation.');
    revalidatePath('/admin/business', 'layout');
    revalidatePath('/staff', 'layout');
    return { success: 'Saved successfully.', next, stamp: Date.now() };
  } catch (error) {
    return { error: error.message || 'Unable to save.' };
  }
}
