import { signupPhone } from './auth.js';

export function contactFields(fields) {
  const data = Object.fromEntries([...fields].map(([key, value]) => [key, value.trim()]));
  data.phone = signupPhone(data.phone);
  if (!data.phone) throw new RangeError('Enter a 10-digit Indian mobile number starting with 6–9.');
  if ('postal_code' in data && !/^[1-9]\d{5}$/.test(data.postal_code)) {
    throw new RangeError('Enter a valid six-digit PIN code.');
  }
  return data;
}

export function preferenceChanges(fields, current) {
  const changes = {};
  for (const key of ['protocol_paused', 'email_marketing']) {
    if (fields.has(key) !== Boolean(current[key])) changes[key] = fields.has(key);
  }
  return changes;
}
