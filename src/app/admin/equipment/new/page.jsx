import { db } from '@/lib/db';
import { createEquipmentRecord } from '@/app/actions/admin';
import RecordForm from '../../operations/RecordForm';

export default async function NewEquipmentPage() {
  const customers = await db.customer.findMany({ select: { id: true, companyName: true, contactPerson: true }, orderBy: { companyName: 'asc' } });
  return <RecordForm title="Add Equipment" action={createEquipmentRecord} back="/admin/equipment" customers={customers} fields={[
    { name: 'type', label: 'Equipment type', required: true }, { name: 'manufacturer', label: 'Manufacturer' },
    { name: 'model', label: 'Model' }, { name: 'serialNumber', label: 'Serial number' }, { name: 'location', label: 'Location' },
  ]} />;
}
