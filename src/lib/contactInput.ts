export interface ParsedContact {
  raw: string;
  isValid: boolean;
  isPhone: boolean;
  tenDigitPhone: string;
  emailForStorage: string;
  displayLabel: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Parses a unified Email Address or 10-digit Indian mobile number (+91 optional),
 * normalizing mobile entries into a `@sms.railquick.in` storage identifier alongside
 * display formatting (`+91XXXXXXXXXX`).
 */
export function parseEmailOrIndianPhone(input: string): ParsedContact {
  const raw = String(input || '').trim();
  const digits = raw.replace(/\D/g, '');
  const looksPhone =
    /^[0-9+\s()-]{10,16}$/.test(raw) &&
    (digits.length === 10 ||
      (digits.length === 11 && digits.startsWith('0')) ||
      (digits.length === 12 && digits.startsWith('91')));

  if (looksPhone) {
    const tenDigitPhone = digits.slice(-10);
    return {
      raw,
      isValid: true,
      isPhone: true,
      tenDigitPhone,
      emailForStorage: `${tenDigitPhone}@sms.railquick.in`,
      displayLabel: `+91${tenDigitPhone}`,
    };
  }

  const isEmail = EMAIL_REGEX.test(raw);
  return {
    raw,
    isValid: isEmail,
    isPhone: false,
    tenDigitPhone: '',
    emailForStorage: raw,
    displayLabel: raw,
  };
}
