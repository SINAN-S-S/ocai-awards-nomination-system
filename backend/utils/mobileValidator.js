const INDIAN_MOBILE_10_REGEX = /^[6-9]\d{9}$/;
const INTL_MOBILE_REGEX = /^\+[0-9]{7,15}$/;

function isValidMobileNumber(value) {
  const raw = String(value || '').trim();
  if (!raw || !/^[0-9+\-\s()]{7,20}$/.test(raw)) {
    return false;
  }

  const compact = raw.replace(/[\s\-()]/g, '');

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

module.exports = {
  isValidMobileNumber,
};

