import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { db } from '@/lib/db';
import { runScheduledJob } from '@/lib/automation/ruleEngine';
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

  // Lightweight Supabase keep-alive query to prevent free-tier inactivity pausing
  await db.$queryRaw`SELECT 1`;

  const now = new Date();
  const lockUntil = new Date(now.getTime() + 5 * 60000);
  const jobKeys = [
    'DAILY_LOW_STOCK_CHECK',
    'DAILY_AMC_RENEWAL_CHECK',
    'DAILY_INVOICE_DUE_CHECK',
    'DAILY_CRM_FOLLOWUP_CHECK',
    'DAILY_APPROVAL_SUMMARY',
    'AI_DAILY_EXECUTIVE_SUMMARY',
  ];
  const executedJobs = [];

  for (const jobKey of jobKeys) {
    const existing = await db.scheduledJob.findUnique({ where: { jobKey } });
    if (existing && (!existing.isActive || (existing.lockedUntil && existing.lockedUntil > now))) {
      continue;
    }
    await db.scheduledJob.upsert({
      where: { jobKey },
      update: { lockedUntil: lockUntil },
      create: {
        jobKey,
        name: jobKey.replace(/_/g, ' '),
        cronExpression: '0 4 * * *',
        timezone: 'Asia/Kolkata',
        lockedUntil: lockUntil,
      },
    });
    const res = await runScheduledJob(jobKey, 'CRON_SCHEDULER');
    await db.scheduledJob.update({
      where: { jobKey },
      data: {
        lockedUntil: null,
        nextRunAt: new Date(now.getTime() + 24 * 3600000),
      },
    });
    executedJobs.push(res.jobKey);
  }

  const emailResult = await processEmailOutbox(25);
  return NextResponse.json({ ok: true, executedJobs, emailResult });
}

export async function GET(req) {
  return handleCron(req);
}

export async function POST(req) {
  return handleCron(req);
}
