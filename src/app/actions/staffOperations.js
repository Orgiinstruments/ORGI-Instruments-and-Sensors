'use server';

import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { db } from '@/lib/db';
import { revalidatePath } from 'next/cache';
import { randomUUID } from 'node:crypto';
import { publishBusinessEvent } from '@/lib/automation/eventBus';
import { calculateDraftTotals } from '@/lib/staff/quotationTotals.mjs';

const inquiryStatuses = ['NEW', 'CONTACTED', 'REQUIREMENT_VERIFIED', 'QUOTATION', 'NEGOTIATION', 'WON', 'LOST', 'CLOSED'];
const orderStatuses = ['SCHEDULED', 'ASSIGNED', 'IN_PROGRESS', 'COMPLETED'];

function required(form, key, max = 2000) {
  const value = String(form.get(key) || '').trim();
  if (!value || value.length > max) throw new Error(`Enter a valid ${key}.`);
  return value;
}

export async function saveStaffOperation(_previous, form) {
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;
  if (!userId) return { error: 'Please sign in again.' };
  const operation = String(form.get('operation') || '');
  const id = String(form.get('id') || '');
  let next;
  try {
    if (operation === 'create-inquiry') {
      const email = required(form, 'email', 150);
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('Enter a valid email.');
      const item = await db.inquiry.create({ data: {
        referenceNumber: `INQ-${randomUUID().slice(0, 12).toUpperCase()}`,
        name: required(form, 'name', 100), email, company: String(form.get('company') || '').trim() || null,
        phone: String(form.get('phone') || '').trim() || null, service: String(form.get('service') || '').trim() || null,
        message: required(form, 'message', 10000), assignedToId: userId,
      } });
      next = `/staff/records/inquiries/${item.id}`;
      await publishBusinessEvent({ eventName: 'INQUIRY_CREATED', module: 'CRM', actorId: userId, entityType: 'INQUIRY', entityId: item.id, summary: `Inquiry ${item.referenceNumber} created.` });
    } else if (['inquiry-status', 'inquiry-note', 'follow-up'].includes(operation)) {
      const inquiry = await db.inquiry.findFirst({ where: { id, assignedToId: userId } });
      if (!inquiry) throw new Error('Assigned inquiry not found.');
      if (operation === 'inquiry-status') {
        const status = required(form, 'status', 40);
        if (!inquiryStatuses.includes(status)) throw new Error('Invalid inquiry status.');
        await db.inquiry.update({ where: { id }, data: { status, ...(status === 'CONTACTED' ? { lastContactedAt: new Date() } : {}) } });
      } else if (operation === 'inquiry-note') {
        await db.inquiryNote.create({ data: { inquiryId: id, authorId: userId, note: required(form, 'note') } });
      } else {
        const date = new Date(required(form, 'date', 10) + 'T00:00:00+05:30');
        if (Number.isNaN(date.getTime())) throw new Error('Enter a valid date.');
        await db.followUp.create({ data: { inquiryId: id, userId, date, time: String(form.get('time') || '') || null, note: required(form, 'note') } });
      }
      await db.activityLog.create({ data: { action: operation.toUpperCase().replaceAll('-', '_'), entity: 'INQUIRY', entityId: id, userId, details: operation === 'inquiry-status' ? String(form.get('status')) : operation } });
      next = `/staff/records/inquiries/${id}`;
    } else if (operation === 'complete-follow-up') {
      const result = await db.followUp.updateMany({ where: { id, userId, status: 'PENDING' }, data: { status: 'COMPLETED' } });
      if (!result.count) throw new Error('Pending follow-up not found.');
      next = '/staff/follow-ups';
    } else if (operation === 'order-progress') {
      const status = required(form, 'status', 40);
      const note = required(form, 'note');
      if (!orderStatuses.includes(status)) throw new Error('Invalid work order status.');
      const result = await db.workOrder.updateMany({ where: { id, assignedToId: userId, status: { notIn: ['CLOSED', 'COMPLETED'] } }, data: { status } });
      if (!result.count) throw new Error('Active assigned work order not found.');
      await db.activityLog.create({ data: { action: 'WORK_ORDER_PROGRESS', entity: 'WORK_ORDER', entityId: id, userId, details: JSON.stringify({ status, note }) } });
      next = `/staff/records/work-orders/${id}`;
    } else if (['service-report', 'standalone-report'].includes(operation)) {
      const order = operation === 'service-report' ? await db.workOrder.findFirst({ where: { id, assignedToId: userId } }) : null;
      if (operation === 'service-report' && !order) throw new Error('Assigned work order not found.');
      const customerId = order?.customerId || required(form, 'customerId', 100);
      if (!order) {
        const [assignedOrder, assignedVisit] = await Promise.all([
          db.workOrder.findFirst({ where: { customerId, assignedToId: userId }, select: { id: true } }),
          db.serviceVisit.findFirst({ where: { customerId, technicianId: userId }, select: { id: true } }),
        ]);
        if (!assignedOrder && !assignedVisit) throw new Error('No assigned work for this customer.');
      }
      const photos = String(form.get('photos') || '').split(/\r?\n/).map(x => x.trim()).filter(Boolean);
      if (photos.some(x => !/^https?:\/\/\S+$/i.test(x))) throw new Error('Enter one HTTP or HTTPS attachment URL per line.');
      const attachments = form.getAll('attachments').filter(f => typeof f !== 'string' && f.size);
      if (attachments.reduce((n, f) => n + f.size, 0) > 700000) throw new Error('Attachments must total 700 KB or less. Use a link for larger files.');
      for (const file of attachments) {
        if (!['image/jpeg', 'image/png', 'image/webp', 'application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'].includes(file.type)) throw new Error('Choose an image, PDF or Word document.');
        photos.push(`data:${file.type};base64,${Buffer.from(await file.arrayBuffer()).toString('base64')}`);
      }
      const report = await db.serviceReport.create({ data: {
        reportNumber: `SR-${randomUUID().slice(0, 12).toUpperCase()}`, customerId,
        workOrderId: order?.id || null, technicianId: userId, date: new Date(), workPerformed: required(form, 'workPerformed', 10000),
        observations: String(form.get('observations') || '') || null, issues: String(form.get('issues') || '') || null,
        recommendations: String(form.get('recommendations') || '') || null, photos: JSON.stringify(photos),
      } });
      next = `/staff/records/service-reports/${report.id}`;
    } else if (operation === 'submit-quotation') {
      const result = await db.quotation.updateMany({ where: { id, createdBy: userId, status: 'DRAFT' }, data: { status: 'PENDING_APPROVAL' } });
      if (!result.count) throw new Error('Draft quotation not found.');
      await db.activityLog.create({ data: { action: 'QUOTATION_SUBMITTED', entity: 'QUOTATION', entityId: id, userId, details: 'Submitted for Admin review.' } });
      next = '/staff/quotations';
    } else if (operation === 'edit-quotation') {
      const scopeOfWork = required(form, 'scopeOfWork', 10000);
      const items = JSON.parse(String(form.get('items') || '[]'));
      const { lines, subtotal, taxRate, taxAmount, discount, grandTotal } = calculateDraftTotals(items, form.get('taxRate'), form.get('discount'));
      await db.$transaction(async tx => {
        const result = await tx.quotation.updateMany({ where: { id, createdBy: userId, status: { in: ['DRAFT', 'RETURNED_FOR_REVISION'] } }, data: {
          service: required(form, 'service', 200), scopeOfWork, termsConditions: String(form.get('termsConditions') || ''),
          status: 'DRAFT', subtotal, taxRate, taxAmount, discount, grandTotal,
        } });
        if (!result.count) throw new Error('Draft quotation not found.');
        await tx.quotationItem.deleteMany({ where: { quotationId: id } });
        await tx.quotationItem.createMany({ data: lines.map(line => ({ ...line, quotationId: id })) });
      });
      next = `/staff/records/quotations/${id}`;
    } else if (operation === 'profile') {
      await db.user.update({ where: { id: userId }, data: {
        name: required(form, 'name', 100),
        department: String(form.get('department') || '').trim().slice(0, 100) || null,
        designation: String(form.get('designation') || '').trim().slice(0, 100) || null,
        phone: String(form.get('phone') || '').trim().slice(0, 30) || null,
      } });
      next = '/staff/profile';
    } else if (operation === 'read-notification') {
      await db.notification.updateMany({ where: { id, userId }, data: { read: true } });
      next = '/staff/notifications';
    } else {
      throw new Error('Unknown operation.');
    }
    revalidatePath('/staff', 'layout');
    revalidatePath('/admin', 'layout');
    return { success: 'Saved successfully.', next, stamp: Date.now() };
  } catch (error) {
    return { error: error.message || 'Unable to save changes.' };
  }
}
