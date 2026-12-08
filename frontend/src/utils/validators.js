export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const INDIAN_MOBILE_10_REGEX = /^[6-9]\d{9}$/;
const INTL_MOBILE_REGEX = /^\+[0-9]{7,15}$/;

export function isValidEmail(value) {
  return EMAIL_REGEX.test(String(value || '').trim());
}

export function isValidMobile(value) {
  const raw = String(value || '').trim();
  if (!raw || !/^[0-9+\-\s()]{7,20}$/.test(raw)) {
    return false;
  }

  const compact = raw.replace(/[\s\-()]/g, '');

  // Enforce 10-digit Indian mobile rules for +91, 91+10-digit, or plain 10-digit inputs
  if (compact.startsWith('+91')) {
    return INDIAN_MOBILE_10_REGEX.test(compact.slice(3));
  }
  if (compact.startsWith('91') && compact.length === 12) {
    return INDIAN_MOBILE_10_REGEX.test(compact.slice(2));
  }
  if (compact.startsWith('+')) {
    return INTL_MOBILE_REGEX.test(compact);
  }
  return INDIAN_MOBILE_10_REGEX.test(compact);
}

export function isValidHttpUrl(value) {
  try {
    const parsed = new URL(String(value || '').trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}
