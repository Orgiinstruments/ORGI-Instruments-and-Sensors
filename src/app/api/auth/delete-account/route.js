import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { db } from '@/lib/db';
import bcrypt from 'bcryptjs';
import { checkRateLimit, getClientIp } from '@/lib/rateLimit';

export async function POST(req) {
  try {
    const ip = getClientIp(req);
    if (!checkRateLimit(`delete:${ip}`, 15, 60 * 1000)) {
      return NextResponse.json({ message: 'Too many requests. Please try again later.' }, { status: 429 });
    }

    const session = await getServerSession(authOptions);
    if (!session?.user?.id || !session?.user?.email) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const email = session.user.email.toLowerCase();
    if (email === 'jkporgi@gmail.com' || session.user.role === 'ADMIN') {
      return NextResponse.json(
        { message: 'The primary administrator account cannot be deleted.' },
        { status: 403 }
      );
    }

    const { password } = await req.json();
    if (!password) {
      return NextResponse.json({ message: 'Password confirmation is required.' }, { status: 400 });
    }

    const user = await db.user.findUnique({ where: { id: session.user.id } });
    if (!user || !user.password) {
      return NextResponse.json({ message: 'Account not found.' }, { status: 404 });
    }

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) {
      return NextResponse.json({ message: 'Incorrect password.' }, { status: 400 });
    }

    await db.user.delete({ where: { id: user.id } });
    return NextResponse.json({ message: 'Account deleted successfully.' }, { status: 200 });
  } catch (error) {
    console.error('Delete account error:', error);
    return NextResponse.json({ message: 'Failed to delete account.' }, { status: 500 });
  }
}
