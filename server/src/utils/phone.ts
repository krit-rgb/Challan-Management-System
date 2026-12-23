// Indian mobile numbers, compared by their 10 digits so that "+91 98765 43210"
// and "09876543210" match. Returns '' for anything else.
export const normalizePhone = (value: unknown): string => {
  const digits = String(value ?? '')
    .replace(/\D/g, '')
    .replace(/^(91|0)(?=\d{10}$)/, '');

  return /^[6-9]\d{9}$/.test(digits) ? digits : '';
};
