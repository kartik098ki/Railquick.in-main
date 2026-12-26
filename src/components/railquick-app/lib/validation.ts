/**
 * Shared validation and normalization helpers for RailQuick customer inputs.
 */

export const INDIAN_MOBILE_REGEX = /^[6-9]\d{9}$/;

/** Extracts up to 10 national digits (stripping leading 91 country prefix when present). */
export function extractIndianMobileDigits(raw: string): string {
  const digits = String(raw || '').replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) {
    return digits.slice(2);
  }
  if (digits.length > 10 && digits.startsWith('91')) {
    return digits.slice(2, 12);
  }
  return digits.slice(0, 10);
}

/** Validates an Indian mobile number (10 digits starting with 6, 7, 8, or 9). */
export function validateIndianMobile(raw: string): {
  ok: boolean;
  digits: string;
  normalized: string;
  error?: string;
} {
  const digits = extractIndianMobileDigits(raw);
  if (digits.length === 0) {
    return {
      ok: false,
      digits,
      normalized: '',
      error: 'Please enter your 10-digit mobile number.',
    };
  }
  if (!/^[6-9]/.test(digits)) {
    return {
      ok: false,
      digits,
      normalized: '',
      error: 'Enter a valid Indian mobile number starting with 6, 7, 8, or 9.',
    };
  }
  if (!INDIAN_MOBILE_REGEX.test(digits)) {
    return {
      ok: false,
      digits,
      normalized: '',
      error: 'Please enter all 10 digits of your mobile number.',
    };
  }
  return { ok: true, digits, normalized: `+91 ${digits}` };
}
