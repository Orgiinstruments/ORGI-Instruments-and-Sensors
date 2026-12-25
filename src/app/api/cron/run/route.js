import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { processEmailOutbox } from '@/lib/automation/emailWorker';

async function handleCron(req) {
  const authHeader = req.headers.get('authorization');
  const cronSecret = process.env.CRON_SECRET;
  const hasValidCronSecret = Boolean(cronSecret && authHeader === `Bearer ${cronSecret}`);

  if (!hasValidCronSecret) {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.role !== 'ADMIN' || session.user.email?.toLowerCase() !== 'jkporgi@gmail.com') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
  }

  const emailResult = await processEmailOutbox(25);
  return NextResponse.json({ ok: true, emailResult });
}

export async function GET(req) {
  return handleCron(req);
}

export async function POST(req) {
  return handleCron(req);
}
