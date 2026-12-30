import test from 'node:test';
import assert from 'node:assert/strict';
import { orderRequest, pendingRequest, submitOrder, orderMessage } from '../src/api/orders.js';

const id = '11111111-1111-4111-8111-111111111111';
const request = orderRequest(id, 'cod');

test('only supported payment methods and quote IDs can be submitted', () => {
  assert.throws(() => orderRequest(id, 'card'));
  assert.throws(() => orderRequest('wrong', 'payu'));
  assert.equal(pendingRequest('broken'), null);
  assert.deepEqual(Object.keys(request), ['quote_id', 'payment_method', 'idempotency_key']);
});

test('recovering a request retains its key and strips injected fields', () => {
  assert.deepEqual(pendingRequest(JSON.stringify({ ...request, customer_id: 1, total: 0, idempotency_key: 'new' })), request);
  assert.equal(orderRequest(id, 'payu').idempotency_key, request.idempotency_key);
});

test('lost response requires explicit retry and reuses the original order', async () => {
  const calls = [];
  const order = { order_number: 'TB-20261228-ABC123', currency: 'INR', total_paise: 10000, payment_method: 'cod' };
  const api = { request: async (path, options) => {
    assert.equal(path, 'orders');
    assert.equal(options.method, 'POST');
    calls.push(options.data);
    if (calls.length === 1) throw new Error('lost response');
    return { body: { success: true, data: { order, idempotent_replay: true } } };
  }};
  await assert.rejects(submitOrder(request, api), /lost response/);
  assert.equal(calls.length, 1);
  assert.deepEqual(await submitOrder(request, api), order);
  assert.deepEqual(calls, [request, request]);
});

test('invalid responses cannot produce confirmation', async () => {
  await assert.rejects(submitOrder(request, { request: async () => ({ body: { success: true } }) }));
  assert.match(orderMessage('quote_expired'), /expired/);
  assert.match(orderMessage('cod_disabled'), /unavailable/);
});
