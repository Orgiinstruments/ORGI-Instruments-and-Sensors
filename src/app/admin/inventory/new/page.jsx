import { createPartRecord } from '@/app/actions/admin';
import RecordForm from '../../operations/RecordForm';

export default function NewPartPage() {
  return <RecordForm title="Add Part" action={createPartRecord} back="/admin/inventory" fields={[
    { name: 'partNumber', label: 'Part number', required: true }, { name: 'name', label: 'Part name', required: true },
    { name: 'category', label: 'Category' }, { name: 'manufacturer', label: 'Manufacturer' },
    { name: 'location', label: 'Location' }, { name: 'minimumStock', label: 'Minimum stock', type: 'number', min: 0 },
  ]} />;
}
