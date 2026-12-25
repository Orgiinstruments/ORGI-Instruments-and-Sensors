import { notFound } from 'next/navigation';
import { db } from '@/lib/db';
import { updateIndustry } from '@/app/actions/admin';
import IndustryForm from '../../IndustryForm';

export default async function EditIndustryPage({ params }) {
  const { id } = await params;
  const industry = await db.industry.findUnique({ where: { id } });
  if (!industry) notFound();
  return <IndustryForm title="Edit Industry" industry={industry} action={updateIndustry.bind(null, id)} />;
}
