// "pb 10-ab 1234" and "PB10AB1234" must find the same vehicle.
export const normalizeRegistration = (value: unknown): string =>
  String(value ?? '')
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '');

export const isValidRegistration = (value: string): boolean =>
  /^[A-Z0-9]{4,12}$/.test(value);
