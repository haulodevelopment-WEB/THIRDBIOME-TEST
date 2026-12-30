import test from 'node:test';
import assert from 'node:assert/strict';
import { allowedMethod, sandboxFields, startPayment } from '../src/api/payments.js';

const options = { payu_sandbox: true, cod: { enabled: true, minimum_paise: 100, maximum_paise: 50000 } };
const order = { order_number: 'TB-20261228-ABC123', total_paise: 12345, payment_method: 'payu' };
const url = 'https://api.example.invalid/api/v1/payments/payu/return';
const data = {
  checkout_url: 'https://test.payu.in/_payment', transaction_id: 'test-id', currency: 'INR', amount_paise: 12345,
  fields: { hash: 'test', key: 'test', txnid: 'test-id', amount: '123.45', udf1: order.order_number, surl: url, furl: url },
};

test('COD respects inclusive limits and disabled methods', () => {
  for (const total of [100, 50000]) assert.equal(allowedMethod(options, 'cod', total), true);
  for (const total of [99, 50001]) assert.equal(allowedMethod(options, 'cod', total), false);
  assert.equal(allowedMethod({ cod: { ...options.cod, enabled: false } }, 'cod', 100), false);
  assert.equal(allowedMethod(null, 'payu', 100), false);
});

test('sandbox checkout rejects live endpoints, mismatched totals and wrong orders', () => {
  assert.deepEqual(sandboxFields(data, order), data.fields);
  for (const change of [{ checkout_url: 'https://secure.payu.in/_payment' }, { amount_paise: 1 },
    { transaction_id: 'different' }, { fields: { ...data.fields, udf1: 'other' } },
    { fields: { ...data.fields, amount: '1.00' } }]) {
    assert.throws(() => sandboxFields({ ...data, ...change }, order));
  }
});

test('unconfigured sandbox cannot initiate payment', async () => {
  await assert.rejects(startPayment(order, { request: async path => {
    assert.equal(path, 'checkout/payment-options');
    return { body: { data: { payu_sandbox: false } } };
  }}), /unavailable/);
});

test('COD confirmation submits no client amount and leaves payment pending', async () => {
  const result = await startPayment({ ...order, payment_method: 'cod' }, { request: async (path, input) => {
    assert.equal(path, 'orders/' + order.order_number + '/payments/cod');
    assert.equal(input.method, 'POST');
    assert.equal(input.data, undefined);
    return { body: { data: { ...order, payment_method: 'cod', order_status: 'confirmed', payment_status: 'pending' } } };
  }});
  assert.equal(result.order_status, 'confirmed');
  assert.equal(result.payment_status, 'pending');
});
