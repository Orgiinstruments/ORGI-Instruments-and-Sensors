import StaffWorkspace from '@/components/staff/StaffWorkspace';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { redirect } from 'next/navigation';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Staff Dashboard | ORGI Instruments & Sensors',
  robots: 'noindex, nofollow',
};

export default async function StaffLayout({ children }) {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    redirect('/staff/login?callbackUrl=/staff/dashboard');
  }

  if (session.user.role === 'CUSTOMER') {
    redirect('/portal');
  }

  const isAdmin =
    session.user.role === 'ADMIN' &&
    session.user.email?.toLowerCase() === 'jkporgi@gmail.com';

  return <StaffWorkspace session={session} isAdmin={isAdmin}>{children}</StaffWorkspace>;
}
