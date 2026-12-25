'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { createRequisition } from '@/app/actions/erp';

export async function submitStaffRequisition(_previous, formData) {
  try {
    await createRequisition(formData);
  } catch (error) {
    return { error: error.message || 'Unable to submit requisition.' };
  }
  revalidatePath('/staff/requisitions');
  revalidatePath('/staff/requisition-history');
  revalidatePath('/staff/dashboard');
  redirect('/staff/requisitions');
}
