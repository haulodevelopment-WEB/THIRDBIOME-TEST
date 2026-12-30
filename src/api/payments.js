import { customerApi } from './client.js';

export function allowedMethod(options, method, total) {
  if (method === 'payu') return options?.payu_sandbox === true;
  const cod = options?.cod;
  return method === 'cod' && cod?.enabled === true && total >= cod.minimum_paise &&
    (cod.maximum_paise === null || total <= cod.maximum_paise);
}

export function sandboxFields(data, order) {
  const fields = data?.fields;
  if (data?.checkout_url !== 'https://test.payu.in/_payment' || data.currency !== 'INR' ||
      data.amount_paise !== order.total_paise || !fields?.hash || !fields.key ||
      !fields.txnid || fields.txnid !== data.transaction_id || fields.udf1 !== order.order_number ||
      fields.amount !== (order.total_paise / 100).toFixed(2) ||
      ![fields.surl, fields.furl].every(url => /^https:\/\//.test(url))) {
    throw new Error('Invalid sandbox payment details');
  }
  return fields;
}

export async function startPayment(order, api = customerApi()) {
  const cod = order.payment_method === 'cod';
  if (!cod) {
    const { body } = await api.request('checkout/payment-options');
    if (!allowedMethod(body.data, 'payu', order.total_paise)) throw new Error('Sandbox unavailable');
  }
  const { body } = await api.request('orders/' + encodeURIComponent(order.order_number) +
    '/payments/' + (cod ? 'cod' : 'payu'), { method: 'POST', signal: AbortSignal.timeout(20000) });
  if (cod) {
    if (body.data?.order_number !== order.order_number || body.data.payment_method !== 'cod') throw new Error();
    return body.data;
  }
  const fields = sandboxFields(body.data, order);
  const form = document.createElement('form');
  form.method = 'POST';
  form.action = 'https://test.payu.in/_payment';
  for (const name of ['key','txnid','amount','productinfo','firstname','email','phone','surl','furl',
    'udf1','udf2','udf3','udf4','udf5','hash']) {
    const input = document.createElement('input');
    input.type = 'hidden';
    input.name = name;
    input.value = fields[name] ?? '';
    form.append(input);
  }
  document.body.append(form);
  form.submit();
  form.remove();
}
