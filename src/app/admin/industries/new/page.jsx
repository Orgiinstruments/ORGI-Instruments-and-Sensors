import IndustryForm from '../IndustryForm';
import { createIndustry } from '@/app/actions/admin';

export default function NewIndustryPage() {
  return <IndustryForm title="New Industry" action={createIndustry} />;
}
