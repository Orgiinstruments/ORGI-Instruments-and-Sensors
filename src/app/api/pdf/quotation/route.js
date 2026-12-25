import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { isOwnerAdminUser } from '@/lib/authGuard';
import { db } from '@/lib/db';
import { getCompanyProfile } from '@/lib/companyConfig';
import { generateQuotationPDF } from '@/lib/pdfTemplate';

export async function GET(request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (!id) {
      return NextResponse.json({ error: 'Missing quotation ID' }, { status: 400 });
    }

    const quotation = await db.quotation.findUnique({
      where: { id },
      include: { items: true, user: true },
    });

    if (!quotation) {
      return NextResponse.json({ error: 'Quotation not found' }, { status: 404 });
    }

    // Strict IDOR protection: Owner Admin, creating Staff member, or matching Customer email only
    const isAdmin = isOwnerAdminUser(session.user);
    const isCreator = session.user.role === 'STAFF' && quotation.createdBy === session.user.id;
    const isCustomerOwner =
      session.user.role === 'CUSTOMER' &&
      Boolean(session.user.email) &&
      quotation.email?.toLowerCase() === session.user.email.toLowerCase();

    if (!isAdmin && !isCreator && !isCustomerOwner) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const company = await getCompanyProfile();
    const pdfBuffer = generateQuotationPDF(quotation, company);

    const safeFileNumber = String(quotation.quotationNumber || 'quotation').replace(/[^a-zA-Z0-9._-]/g, '_');

    return new NextResponse(pdfBuffer, {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="${safeFileNumber}.pdf"`,
        'Cache-Control': 'no-store',
      },
    });
  } catch (err) {
    console.error('PDF generation error:', err);
    return NextResponse.json({ error: 'Failed to generate PDF' }, { status: 500 });
  }
}
