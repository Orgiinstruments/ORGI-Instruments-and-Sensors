import { db } from './db';
import { logger } from './logger';

export const DEFAULT_COMPANY_PROFILE = {
  legalName: 'ORGI INSTRUMENTS & SENSORS',
  shortName: 'ORGI',
  tagline: 'NABL Accredited Calibration Lab (CC-2554)',
  accreditation: 'NABL Accredited Calibration Lab',
  accreditationNumber: 'CC-2554',
  isoStandard: 'ISO/IEC 17025:2017',
  accreditationValidity: '07/02/2025 to 06/02/2029',
  description: 'ORGI INSTRUMENTS & SENSORS is an NABL Accredited Calibration Laboratory (CC-2554, ISO/IEC 17025:2017) in Ambattur, Chennai providing Electro Technical, Mechanical, and Thermal calibration services alongside Thermocouples and Industrial Heating Products.',
  email: 'orginabllab@gmail.com',
  billingEmail: 'orginabllab@gmail.com',
  phone: '+91 9444386671',
  labCell: '+91 9444386671',
  secondaryPhone: '',
  whatsapp: '+91 9444386671',
  secondaryWhatsapp: '',
  address: 'No. 8A, Natarajan Street, Padmavathi Srinivasan Nagar, Ambattur, Chennai – 600053',
  workingHours: '9:30 AM – 5:30 PM',
  googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=ORGI+Instruments+and+Sensors+Ambattur+Chennai',
  gstin: '', // Pending business owner verification
  pan: '', // Official PAN
  cin: '', // Official CIN
  bankName: '', // Official Bank Name
  bankAccount: '', // Official Bank Account
  bankIfsc: '', // Official IFSC Code
  bankBeneficiary: 'ORGI Instruments & Sensors',
  jurisdiction: 'Competent Courts in Chennai, Tamil Nadu, India',
  linkedin: '',
  twitter: '',
  websiteUrl: process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000',
  country: 'IN'
};

// Known synthetic/placeholder values to filter out from DB/CMS entries
const KNOWN_SYNTHETIC_STRINGS = [];

function isSynthetic(val) {
  if (!val || typeof val !== 'string') return false;
  const lower = val.toLowerCase().trim();
  return KNOWN_SYNTHETIC_STRINGS.some(syn => lower.includes(syn));
}

function sanitizeValue(val, fallback = '') {
  if (!val || typeof val !== 'string') return fallback;
  if (isSynthetic(val)) return fallback;
  return val.trim();
}

/**
 * Retrieves the unified authoritative ORGI Instruments & Sensors Company Profile.
 * Merges database settings (CONTENT_CONTACT & individual setting keys) over the default profile.
 * Strips any residual synthetic/placeholder/legacy data and returns clean values.
 */
export async function getCompanyProfile() {
  if (!process.env.DATABASE_URL) {
    return { ...DEFAULT_COMPANY_PROFILE };
  }
  // Cache for 60 seconds to avoid per-request DB hit
  if (getCompanyProfile._cache && Date.now() - getCompanyProfile._cacheTime < 60000) {
    return getCompanyProfile._cache;
  }
  // Deduplicate concurrent in-flight DB calls
  if (getCompanyProfile._inFlight) {
    return getCompanyProfile._inFlight;
  }
  getCompanyProfile._inFlight = (async () => {
  try {
    const rawSettings = await db.setting.findMany({
      where: {
        OR: [
          { key: 'CONTENT_CONTACT' },
          { key: { in: [
            'companyName',
            'contactEmail',
            'billingEmail',
            'contactPhone',
            'location',
            'contactAddress',
            'workingHours',
            'company_gstin',
            'company_pan',
            'company_cin',
            'bank_name',
            'bank_account',
            'bank_ifsc',
            'bank_beneficiary',
            'jurisdiction',
            'socialLinkedIn',
            'socialTwitter'
          ] } }
        ]
      }
    });

    const settingsMap = rawSettings.reduce((acc, curr) => {
      acc[curr.key] = curr.value;
      return acc;
    }, {});

    let contentContact = {};
    if (settingsMap.CONTENT_CONTACT) {
      try {
        contentContact = JSON.parse(settingsMap.CONTENT_CONTACT);
      } catch {
        contentContact = {};
      }
    }

    const legalName = sanitizeValue(
      settingsMap.companyName || contentContact.companyName,
      DEFAULT_COMPANY_PROFILE.legalName
    );

    const email = sanitizeValue(
      settingsMap.contactEmail || contentContact.email,
      DEFAULT_COMPANY_PROFILE.email
    );

    const billingEmail = sanitizeValue(
      settingsMap.billingEmail || contentContact.billingEmail,
      DEFAULT_COMPANY_PROFILE.billingEmail
    );

    const phone = sanitizeValue(
      settingsMap.contactPhone || contentContact.phone,
      DEFAULT_COMPANY_PROFILE.phone
    );

    const address = sanitizeValue(
      settingsMap.contactAddress || settingsMap.location || contentContact.address,
      DEFAULT_COMPANY_PROFILE.address
    );

    const workingHours = sanitizeValue(
      settingsMap.workingHours || contentContact.workingHours,
      DEFAULT_COMPANY_PROFILE.workingHours
    );

    const gstin = sanitizeValue(
      settingsMap.company_gstin || contentContact.gstin,
      DEFAULT_COMPANY_PROFILE.gstin
    );

    const pan = sanitizeValue(
      settingsMap.company_pan || contentContact.pan,
      DEFAULT_COMPANY_PROFILE.pan
    );

    const cin = sanitizeValue(
      settingsMap.company_cin || contentContact.cin,
      DEFAULT_COMPANY_PROFILE.cin
    );

    const bankName = sanitizeValue(
      settingsMap.bank_name || contentContact.bankName,
      DEFAULT_COMPANY_PROFILE.bankName
    );

    const bankAccount = sanitizeValue(
      settingsMap.bank_account || contentContact.bankAccount,
      DEFAULT_COMPANY_PROFILE.bankAccount
    );

    const bankIfsc = sanitizeValue(
      settingsMap.bank_ifsc || contentContact.bankIfsc,
      DEFAULT_COMPANY_PROFILE.bankIfsc
    );

    const bankBeneficiary = sanitizeValue(
      settingsMap.bank_beneficiary || contentContact.bankBeneficiary,
      DEFAULT_COMPANY_PROFILE.bankBeneficiary
    );

    const jurisdiction = sanitizeValue(
      settingsMap.jurisdiction || contentContact.jurisdiction,
      DEFAULT_COMPANY_PROFILE.jurisdiction
    );

    const linkedin = sanitizeValue(
      settingsMap.socialLinkedIn || contentContact.linkedin,
      DEFAULT_COMPANY_PROFILE.linkedin
    );

    const twitter = sanitizeValue(
      settingsMap.socialTwitter || contentContact.twitter,
      DEFAULT_COMPANY_PROFILE.twitter
    );

    const profile = {
      legalName,
      shortName: DEFAULT_COMPANY_PROFILE.shortName,
      tagline: DEFAULT_COMPANY_PROFILE.tagline,
      accreditation: DEFAULT_COMPANY_PROFILE.accreditation,
      accreditationNumber: DEFAULT_COMPANY_PROFILE.accreditationNumber,
      description: DEFAULT_COMPANY_PROFILE.description,
      email,
      billingEmail,
      phone,
      labCell: DEFAULT_COMPANY_PROFILE.labCell,
      secondaryPhone: '',
      whatsapp: sanitizeValue(settingsMap.whatsapp || contentContact.whatsapp, DEFAULT_COMPANY_PROFILE.whatsapp),
      secondaryWhatsapp: DEFAULT_COMPANY_PROFILE.secondaryWhatsapp,
      googleMapsUrl: DEFAULT_COMPANY_PROFILE.googleMapsUrl,
      address,
      workingHours,
      gstin,
      pan,
      cin,
      bankName,
      bankAccount,
      bankIfsc,
      bankBeneficiary,
      jurisdiction,
      linkedin,
      twitter,
      websiteUrl: DEFAULT_COMPANY_PROFILE.websiteUrl,
      country: DEFAULT_COMPANY_PROFILE.country
    };
    getCompanyProfile._cache = profile;
    getCompanyProfile._cacheTime = Date.now();
    return profile;
  } catch (err) {
    const isUnreachable =
      err?.name === 'PrismaClientInitializationError' ||
      err?.code === 'P1001' ||
      err?.code === 'P1002' ||
      /Can't reach database server/i.test(err?.message || '');

    if (isUnreachable) {
      logger.warn('Database unreachable while fetching company profile; using default profile.', {
        code: err?.code || err?.name,
      });
    } else {
      logger.warn('Error fetching company profile; using default profile.', {
        reason: err?.message,
      });
    }

    const fallback = { ...DEFAULT_COMPANY_PROFILE };
    // Briefly cache fallback (15s) to prevent repeated DB timeout stalls per request
    getCompanyProfile._cache = fallback;
    getCompanyProfile._cacheTime = Date.now() - 45000;
    return fallback;
  } finally {
    getCompanyProfile._inFlight = null;
  }
  })();
  return getCompanyProfile._inFlight;
}
