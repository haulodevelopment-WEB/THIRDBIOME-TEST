import { customerApi } from './client.js';

export const validNumber = number => /^TB-[0-9]{8}-[A-Z0-9]{6}$/.test(number);
export const canCancel = order => !order.cancellation_pending &&
  ['confirmed', 'pending'].includes(order.order_status) &&
  ['pending', 'packed'].includes(order.fulfilment_status);

export function orderLabel(order) {
  const status = ['cancelled', 'rejected'].includes(order.order_status) ? order.order_status
    : order.shipment?.status || (order.fulfilment_status !== 'pending' && order.fulfilment_status) || order.order_status;
  return String(status || '').replaceAll('_', ' ').replace(/^./, letter => letter.toUpperCase());
}

export async function orderAction(number, action, { reason, token, signal } = {}, api = customerApi()) {
  if (!validNumber(number) || !['tracking', 'cancel', 'invoice'].includes(action)) throw new RangeError('Invalid order');
  const options = { signal: signal || AbortSignal.timeout(15000) };
  if (token) {
    if (action !== 'tracking' || !/^[a-f0-9]{64}$/.test(token)) throw new RangeError('Invalid access token');
    options.orderToken = token;
  }
  if (action === 'cancel') {
    const value = reason?.trim();
    if (!value || value.length < 3 || value.length > 500 || /[\x00-\x1f\x7f]/.test(value)) throw new RangeError('Enter a reason of 3–500 characters.');
    options.method = 'POST';
    options.data = { reason: value };
  }
  const { body } = await api.request('orders/' + number + '/' + action, options);
  if (body?.data?.order_number !== number) throw new Error('Order mismatch');
  return body.data;
}

export function historyPath(page, { status, payment, search }) {
  const params = new URLSearchParams();
  if (page > 1) params.set('page', page);
  if (status !== 'all') params.set('status', status);
  if (payment !== 'all') params.set('payment', payment);
  if (search.trim()) params.set('search', search.trim());
  return params.size ? 'orders?' + params : 'orders';
}

export function reorderLink(item) {
  const path = '/products/biome-balance';
  return item?.product_variant_id ? path + '?variant=' + encodeURIComponent(item.product_variant_id) : path;
}
