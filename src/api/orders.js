import { customerApi } from './client.js';

export function orderRequest(quoteId, method) {
  if (!/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(quoteId) ||
      !['payu', 'cod'].includes(method)) throw new Error('Invalid order request');
  return { quote_id: quoteId, payment_method: method, idempotency_key: 'checkout-' + quoteId };
}

export function pendingRequest(raw) {
  try {
    const data = JSON.parse(raw);
    return orderRequest(data.quote_id, data.payment_method);
  } catch {
    return null;
  }
}

export async function submitOrder(data, api = customerApi()) {
  const { body } = await api.request('orders', {
    method: 'POST', data: orderRequest(data.quote_id, data.payment_method), signal: AbortSignal.timeout(20000),
  });
  const order = body?.data?.order;
  if (!body?.success || !order?.order_number || order.payment_method !== data.payment_method ||
      !Number.isSafeInteger(order.total_paise) || order.currency !== 'INR') {
    throw new Error('Unconfirmed order');
  }
  return order;
}

export function orderMessage(reason) {
  switch (reason) {
    case 'quote_expired': return 'Your checkout expired. Review the total and try again.';
    case 'quote_consumed':
    case 'idempotency_conflict': return 'This checkout has already been submitted. Check your orders before ordering again.';
    case 'cod_disabled': return 'Cash on delivery is unavailable. Choose another payment method.';
    case 'cod_below_minimum':
    case 'cod_above_maximum': return 'This total is outside the cash on delivery limits. Choose another payment method.';
    case 'insufficient_stock': return 'Stock changed. Review your cart before continuing.';
    default: return 'Review your cart, delivery address and discount, then try again.';
  }
}
