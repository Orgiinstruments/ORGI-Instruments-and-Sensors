import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { randomUUID } from 'crypto';
import { sendPasswordResetEmail } from '@/lib/email';
import { checkRateLimit, getClientIp } from '@/lib/rateLimit';
import { logger } from '@/lib/logger';

export async function POST(req) {
  try {
    const ip = getClientIp(req);
    
    // Rate limit: 10 requests per 1 minute for Forgot Password API
    if (!checkRateLimit(`forgot:${ip}`, 10, 60 * 1000)) {
      logger.warn('Rate limit exceeded on Forgot Password API', { ip });
      return NextResponse.json({ message: 'Too many requests. Please try again later.' }, { status: 429 });
    }

    const { email: rawEmail } = await req.json();
    const email = typeof rawEmail === 'string' ? rawEmail.trim().toLowerCase() : '';

    if (!email) {
      return NextResponse.json({ message: 'Email is required' }, { status: 400 });
    }

    const user = await db.user.findUnique({ where: { email } });

    // For security reasons, we don't want to confirm whether an email exists or not
    // to prevent email enumeration attacks. We just return success either way.
    if (!user) {
      return NextResponse.json({ message: 'If an account exists, a reset link has been sent.' }, { status: 200 });
    }

    // Delete any existing reset tokens for this user
    await db.resetToken.deleteMany({
      where: { email }
    });

    // Create a new token that expires in 1 hour
    const token = randomUUID();
    const expires = new Date(new Date().getTime() + 1000 * 60 * 60);

    await db.resetToken.create({
      data: {
        email,
        token,
        expires,
      }
    });

    // Send the email
    await sendPasswordResetEmail(email, token);

    return NextResponse.json({ message: 'If an account exists, a reset link has been sent.' }, { status: 200 });
  } catch (error) {
    logger.error('Forgot Password Error', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
