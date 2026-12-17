'use server';
import { db } from '@/lib/db';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { revalidatePath } from 'next/cache';
import { publishBusinessEvent } from '@/lib/automation/eventBus';

export async function addInquiryNote(formData) {
  const session = await getServerSession(authOptions);
  if (!session || session.user?.role === 'CUSTOMER') return { error: 'Unauthorized' };

  const inquiryId = formData.get('inquiryId');
  const noteText = formData.get('note');

  if (!noteText || !inquiryId) return { error: 'Missing required fields' };
  if (typeof noteText !== 'string' || noteText.length > 2000) return { error: 'Note is too long' };

  await db.inquiryNote.create({
    data: {
      note: noteText,
      inquiryId,
      authorId: session.user.id
    }
  });

  await db.activityLog.create({
    data: {
      action: 'NOTE_ADDED',
      entity: 'INQUIRY',
      entityId: inquiryId,
      userId: session.user.id,
      details: 'Added an internal note.'
    }
  });

  revalidatePath(`/admin/inquiries/${inquiryId}`);
}

export async function updateInquiryStatus(formData) {
  const session = await getServerSession(authOptions);
  if (!session || session.user?.role === 'CUSTOMER') return { error: 'Unauthorized' };

  const inquiryId = formData.get('inquiryId');
  const status = formData.get('status');

  if (!status || !inquiryId) return { error: 'Missing required fields' };

  await db.inquiry.update({
    where: { id: inquiryId },
    data: { status }
  });

  await db.activityLog.create({
    data: {
      action: 'STATUS_CHANGED',
      entity: 'INQUIRY',
      entityId: inquiryId,
      userId: session.user.id,
      details: `Changed status to ${status}.`
    }
  });

  await publishBusinessEvent({
    eventName: 'INQUIRY_STATUS_UPDATED',
    module: 'CRM',
    actorId: session.user.id,
    entityType: 'INQUIRY',
    entityId: inquiryId,
    summary: `Inquiry status updated to ${status} by ${session.user.name || session.user.email}.`,
  });

  revalidatePath(`/admin/inquiries/${inquiryId}`);
  revalidatePath(`/admin/inquiries`);
}
