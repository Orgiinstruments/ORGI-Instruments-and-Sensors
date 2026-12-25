import { db } from '@/lib/db';
import { createAmcRecord } from '@/app/actions/admin';
import RecordForm from '../../operations/RecordForm';

export default async function NewAmcPage() {
  const customers = await db.customer.findMany({ select: { id: true, companyName: true, contactPerson: true }, orderBy: { companyName: 'asc' } });
  return <RecordForm title="New AMC" action={createAmcRecord} back="/admin/amcs" customers={customers} fields={[
    { name: 'amcNumber', label: 'Contract number', required: true }, { name: 'startDate', label: 'Start date', type: 'date', required: true },
    { name: 'endDate', label: 'End date', type: 'date', required: true },
    { name: 'frequency', label: 'Visit frequency', options: ['QUARTERLY', 'MONTHLY', 'HALF_YEARLY', 'YEARLY', 'CUSTOM'] },
  ]} />;
}
