import { db } from '@/lib/db';
import { istDay, monthRange } from './calendar.mjs';

export async function loadSchedule(month, userId) {
  const range = monthRange(month);
  const dates = { gte: range.from, lt: range.to };
  const [orders, visits, followUps, checklist] = await Promise.all([
    db.workOrder.findMany({ where: { scheduledDate: dates, ...(userId ? { assignedToId: userId } : {}) }, include: { customer: true, assignedTo: { select: { name: true } } }, orderBy: { scheduledDate: 'asc' } }),
    db.serviceVisit.findMany({ where: { date: dates, ...(userId ? { technicianId: userId } : {}) }, include: { customer: true, technician: { select: { name: true } } }, orderBy: { date: 'asc' } }),
    db.followUp.findMany({ where: { date: dates, status: 'PENDING', ...(userId ? { userId } : {}) }, include: { inquiry: true, user: { select: { name: true } } }, orderBy: { date: 'asc' } }),
    db.workChecklistItem.findMany({ where: { dueAt: dates } }),
  ]);
  const assignedOrders = await db.workOrder.findMany({ where: {
    id: { in: checklist.map(c => c.workOrderId) }, ...(userId ? { assignedToId: userId } : {}),
  }, select: { id: true, workOrderNumber: true, assignedTo: { select: { name: true } } } });
  const orderLookup = new Map(assignedOrders.map(o => [o.id, o]));
  const events = [
    ...orders.map(x => ({ id: 'o-' + x.id, day: istDay(x.scheduledDate), title: x.workOrderNumber, subtitle: x.customer.companyName, owner: x.assignedTo?.name, priority: x.priority, kind: 'Work order', href: userId ? '/staff/records/work-orders/' + x.id : '/admin/work-orders/' + x.id })),
    ...visits.map(x => ({ id: 'v-' + x.id, day: istDay(x.date), title: x.customer.companyName, subtitle: x.timeSlot || x.status, owner: x.technician?.name, kind: 'Visit', href: userId ? '/staff/service-visits' : '/admin/field-service' })),
    ...followUps.map(x => ({ id: 'f-' + x.id, day: istDay(x.date), title: x.inquiry.referenceNumber, subtitle: x.time || 'Follow-up', owner: x.user?.name, kind: 'Follow-up', href: userId ? '/staff/records/inquiries/' + x.inquiryId : '/admin/inquiries/' + x.inquiryId })),
    ...checklist.filter(x => orderLookup.has(x.workOrderId)).map(x => ({ id: 'c-' + x.id, day: istDay(x.dueAt), title: x.title, subtitle: orderLookup.get(x.workOrderId)?.workOrderNumber, owner: orderLookup.get(x.workOrderId)?.assignedTo?.name, priority: x.priority, kind: 'Checklist', href: userId ? '/staff/checklists' : '/admin/work-orders/' + x.workOrderId })),
  ];
  return { range, events };
}
