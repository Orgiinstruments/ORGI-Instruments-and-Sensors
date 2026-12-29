import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { checkRateLimit, getClientIp } from '@/lib/rateLimit';
import { logger } from '@/lib/logger';
import { publishBusinessEvent } from '@/lib/automation/eventBus';

export async function POST(req) {
  try {
    const ip = getClientIp(req);
    // Rate limit: 15 requests per 1 minute for contact API
    if (!checkRateLimit(`contact:${ip}`, 15, 60 * 1000)) {
      logger.warn('Rate limit exceeded on Contact API', { ip });
      return NextResponse.json({ success: false, message: 'Too many requests. Please try again later.' }, { status: 429 });
    }

    const formData = await req.formData();
    
    const rawName = formData.get('fullName');
    const email = formData.get('email');
    const phone = formData.get('phone');
    const company = formData.get('companyName');
    const service = formData.get('serviceRequired');
    const projectLocation = formData.get('projectLocation');
    const expectedTimeline = formData.get('expectedTimeline');
    const projectDescription = formData.get('projectDescription');
    const serviceDetailsRaw = formData.get('serviceDetails');
    
    // Server-side validation (allow Quick Request without fullName by falling back cleanly)
    if (!email || typeof email !== 'string' || !/\S+@\S+\.\S+/.test(email.trim())) {
      return NextResponse.json({ success: false, message: 'Valid email address is required.' }, { status: 400 });
    }
    const name =
      rawName && typeof rawName === 'string' && rawName.trim()
        ? rawName.trim()
        : company && typeof company === 'string' && company.trim()
          ? company.trim()
          : email.trim().split('@')[0];
    if (name.length > 100) {
      return NextResponse.json({ success: false, message: 'Full name is too long.' }, { status: 400 });
    }
    if (email.length > 150) {
      return NextResponse.json({ success: false, message: 'Email address is too long.' }, { status: 400 });
    }
    if (projectDescription && projectDescription.length > 5000) {
      return NextResponse.json({ success: false, message: 'Project description exceeds maximum length.' }, { status: 400 });
    }
    if (phone && phone.length > 20) {
      return NextResponse.json({ success: false, message: 'Phone number exceeds maximum length.' }, { status: 400 });
    }
    if (company && company.length > 200) {
      return NextResponse.json({ success: false, message: 'Company name exceeds maximum length.' }, { status: 400 });
    }
    if (projectLocation && projectLocation.length > 200) {
      return NextResponse.json({ success: false, message: 'Location exceeds maximum length.' }, { status: 400 });
    }
    if (expectedTimeline && expectedTimeline.length > 100) {
      return NextResponse.json({ success: false, message: 'Timeline exceeds maximum length.' }, { status: 400 });
    }

    // Validate service against allowlist (current ORGI divisions + product categories + legacy titles)
    const VALID_SERVICES = [
      'Electro Technical Calibration',
      'Mechanical Calibration',
      'Thermal Calibration',
      'Thermocouples & Industrial Heating Products',
      'Electrical Measurement Calibration',
      'Temperature Calibration',
      'Pressure Instrument Calibration',
      'Instrument Testing & Inspection',
      'Technical Support & Field Service',
      'Annual Calibration Contracts (AMC)',
      'General Inquiry',
      'Other'
    ];
    if (service && !VALID_SERVICES.includes(service)) {
      return NextResponse.json({ success: false, message: 'Invalid service selection.' }, { status: 400 });
    }

    // Validate preferredContactMethod against allowlist
    const VALID_CONTACT_METHODS = ['Phone', 'Email', 'WhatsApp'];
    const contactMethod = formData.get('preferredContactMethod') || 'Email';
    if (!VALID_CONTACT_METHODS.includes(contactMethod)) {
      return NextResponse.json({ success: false, message: 'Invalid contact method.' }, { status: 400 });
    }

    // Parse service-specific details
    let serviceDetails = null;
    if (serviceDetailsRaw) {
      try {
        serviceDetails = JSON.parse(serviceDetailsRaw);
      } catch {
        // Ignore malformed service details
      }
    }

    // We'll keep the raw projectDescription as 'message' in the DB
    let message = projectDescription?.trim() || 'No description provided.';

    // Append service-specific details to message
    if (serviceDetails && Object.keys(serviceDetails).length > 0) {
      const detailsStr = Object.entries(serviceDetails)
        .filter(([, v]) => v)
        .map(([k, v]) => `${k.replace(/([A-Z])/g, ' $1').trim()}: ${v}`)
        .join('\n');
      if (detailsStr) {
        message += `\n\nService-Specific Details:\n${detailsStr}`;
      }
    }

    // Generate Reference Number with random suffix to prevent enumeration
    // Example: ORGI-REQ-2026-A3F7
    const currentYear = new Date().getFullYear();
    const randomSuffix = Math.random().toString(36).substring(2, 6).toUpperCase();
    let referenceNumber = `ORGI-REQ-${currentYear}-${randomSuffix}`;
    while (await db.inquiry.findUnique({ where: { referenceNumber } })) {
      const retrySuffix = Math.random().toString(36).substring(2, 6).toUpperCase();
      referenceNumber = `ORGI-REQ-${currentYear}-${retrySuffix}`;
    }

    const newInquiry = await db.inquiry.create({
      data: {
        referenceNumber,
        name,
        email,
        phone: phone || null,
        company: company || null,
        service: service || null,
        location: projectLocation || null,
        timeline: expectedTimeline || null,
        preferredContactMethod: contactMethod,
        message,
        documentUrl: null,
        status: 'NEW'
      }
    });

    // Create Activity Log
    await db.activityLog.create({
      data: {
        action: 'INQUIRY_CREATED',
        entity: 'INQUIRY',
        entityId: newInquiry.id,
        details: `Customer submitted new service request for ${service || 'General Service'}.`
      }
    });

    await publishBusinessEvent({
      eventName: 'INQUIRY_CREATED',
      module: 'CRM',
      entityType: 'INQUIRY',
      entityId: newInquiry.id,
      notifyAdminEmail: false,
      summary: `New inquiry ${referenceNumber} from ${name} (${company || 'Individual'}) for ${service || 'General Instrumentation'}.`,
    });

    // Notify all active Staff members in-app so new customer requests appear in Staff Portal too
    try {
      const staffMembers = await db.user.findMany({
        where: { role: 'STAFF' },
        select: { id: true },
      });
      if (staffMembers.length > 0) {
        await db.notification.createMany({
          data: staffMembers.map((staff) => ({
            userId: staff.id,
            type: 'INQUIRY_CREATED',
            title: `[CRM] NEW CUSTOMER REQUEST`,
            message: `New inquiry ${referenceNumber} from ${name} (${company || 'Individual'}) for ${service || 'General Instrumentation'}.`,
            entityType: 'INQUIRY',
            entityId: String(newInquiry.id),
            read: false,
          })),
        });
      }
    } catch (staffNotifErr) {
      logger.warn('Failed to create staff inquiry notifications', { reason: staffNotifErr?.message });
    }

    // Send both customer confirmation AND direct admin notification email immediately
    const { sendCustomerInquiryConfirmation, sendAdminInquiryNotification } = await import('@/lib/email');
    await Promise.allSettled([
      sendAdminInquiryNotification({
        referenceNumber,
        name,
        company: company || '',
        email,
        phone: phone || '',
        service: service || 'General Inquiry',
        location: projectLocation || '',
        timeline: expectedTimeline || '',
        message,
      }).catch((err) => logger.error('Failed to send admin inquiry notification', err, { referenceNumber })),
      sendCustomerInquiryConfirmation(email, name, referenceNumber)
        .catch((err) => logger.error('Failed to send customer inquiry confirmation', err, { referenceNumber })),
    ]);

    return NextResponse.json({ success: true, message: 'Inquiry received', referenceNumber });
  } catch (error) {
    logger.error('Contact API Error', error);
    return NextResponse.json({ success: false, message: 'Server error' }, { status: 500 });
  }
}
