import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import bcrypt from 'bcryptjs';
import { checkRateLimit } from '@/lib/rateLimit';
import { logger } from '@/lib/logger';
import { publishBusinessEvent } from '@/lib/automation/eventBus';

export async function POST(req) {
  try {
    const ip = req.headers.get('x-forwarded-for') || req.ip || '127.0.0.1';
    
    // Rate limit: 3 requests per 10 minutes for Registration API
    if (!checkRateLimit(ip, 3, 10 * 60 * 1000)) {
      logger.warn('Rate limit exceeded on Registration API', { ip });
      return NextResponse.json({ message: 'Too many requests. Please try again later.' }, { status: 429 });
    }

    const { name, email: rawEmail, password, confirmPassword } = await req.json();
    const email = typeof rawEmail === 'string' ? rawEmail.trim().toLowerCase() : '';

    if (!name || !email || !password) {
      return NextResponse.json({ message: 'Missing required fields' }, { status: 400 });
    }

    if (confirmPassword !== undefined && password !== confirmPassword) {
      return NextResponse.json({ message: 'Passwords do not match' }, { status: 400 });
    }

    if (email === 'jkporgi@gmail.com') {
      return NextResponse.json({ message: 'This email is reserved for the administrator.' }, { status: 403 });
    }

    if (password.length < 8) {
      return NextResponse.json({ message: 'Password must be at least 8 characters' }, { status: 400 });
    }

    const existingUser = await db.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return NextResponse.json({ message: 'An account with this email already exists' }, { status: 409 });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = await db.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        role: 'PENDING', // Requires owner approval before login
      },
    });

    await publishBusinessEvent({
      eventName: 'STAFF_REGISTRATION_PENDING',
      module: 'AUTH',
      actorId: newUser.id,
      entityType: 'User',
      entityId: newUser.id,
      severity: 'WARNING',
      summary: `New staff account registration awaiting Admin approval: ${name} (${email}).`,
    });

    const { sendVerificationEmail } = await import('@/lib/email');
    
    const token = crypto.randomUUID();
    const expires = new Date(new Date().getTime() + 1000 * 60 * 60 * 24); // 24 hours

    await db.verificationToken.create({
      data: {
        email,
        token,
        expires,
      }
    });

    await sendVerificationEmail(email, token);

    return NextResponse.json(
      { message: 'Account created successfully' },
      { status: 201 }
    );
  } catch (error) {
    logger.error('Registration Error', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
