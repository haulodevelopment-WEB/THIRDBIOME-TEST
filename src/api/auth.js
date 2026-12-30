import { customerApi } from './client.js';

export const submitAuth = (action, data) =>
  customerApi().request('auth/' + action, { method: 'POST', data });

export function destination(search) {
  const target = new URLSearchParams(search).get('redirect');
  return /^\/(account|checkout|track-order)\/?$/.test(target) ? target : '/account';
}

export function authError(error) {
  if (error.status === 419) return 'Your session expired. Please submit again.';
  if (error.status === 429) return 'Too many attempts. Please wait before trying again.';
  if (error.status === 401) return 'Unable to sign in. Check your email and password.';
  if (error.status === 422) return Object.values(error.errors || {}).flat().join(' ') || 'Please check your details.';
  return 'Could not confirm the request. Check your connection and refresh before retrying.';
}

export function signupPhone(value) {
  const digits = value.replace(/[\s()-]/g, '');
  const match = /^(?:\+?91)?([6-9]\d{9})$/.exec(digits);
  return match ? '+91' + match[1] : null;
}

export const checkoutLogin = '/sign-in?redirect=/checkout';

export async function checkoutDestination(expectedId, load = () => customerApi().request('auth/me')) {
  try {
    const { body } = await load();
    if (!body?.customer?.id) throw new Error('Missing customer identity');
    if (expectedId && body.customer.id !== expectedId) return '/checkout';
    return expectedId ? null : '/checkout';
  } catch (error) {
    if ([401, 419].includes(error.status)) return checkoutLogin;
    throw error;
  }
}
