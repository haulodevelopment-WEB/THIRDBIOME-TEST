import test from 'node:test';
import assert from 'node:assert/strict';
import { orderAction, orderLabel, canCancel } from '../src/api/orderHistory.js';

const number = 'TB-20261228-ABC123';
const token = 'a'.repeat(64);
const data = { order_number: number };
const response = { body: { data } };

test('tracking passes the guest token separately from the URL and body', async () => {
  const result = await orderAction(number, 'tracking', { token }, {
    request(path, options) {
      assert.equal(path, 'orders/' + number + '/tracking');
      assert.equal(options.orderToken, token);
      assert.equal(options.data, undefined);
      return response;
    },
  });
  assert.equal(result, data);
});

test('rejects invalid identifiers, actions, tokens and reasons before requesting', async () => {
  const api = { request: assert.fail };
  for (const args of [['../', 'tracking', {}], [number, 'delete', {}],
    [number, 'invoice', { token }], [number, 'tracking', { token: 'short' }],
    ...['  a ', 'a'.repeat(501), 'abc\ndef'].map(reason => [number, 'cancel', { reason }])]) {
    await assert.rejects(orderAction(...args, api), RangeError);
  }
});

test('cancellation posts only the trimmed reason', async () => {
  await orderAction(number, 'cancel', { reason: ' Changed plans ' }, {
    request(path, options) {
      assert.equal(path, 'orders/' + number + '/cancel');
      assert.equal(options.method, 'POST');
      assert.deepEqual(options.data, { reason: 'Changed plans' });
      return response;
    },
  });
});

test('invoice must belong to the requested order and errors propagate', async () => {
  assert.equal(await orderAction(number, 'invoice', {}, { request(path) {
    assert.equal(path, 'orders/' + number + '/invoice');
    return response;
  } }), data);
  await assert.rejects(orderAction(number, 'invoice', {}, { request: () => ({ body: { data: { order_number: 'TB-20261228-ABC999' } } }) }), /mismatch/);
  await assert.rejects(orderAction(number, 'invoice', {}, { request() { throw new Error('Denied'); } }), /Denied/);
});

test('pending reviews and dispatched or cancelled orders block cancellation', () => {
  const order = { order_status: 'confirmed', fulfilment_status: 'packed' };
  assert.ok(canCancel(order));
  assert.ok(canCancel({ ...order, fulfilment_status: 'pending' }));
  assert.ok(!canCancel({ ...order, cancellation_pending: true }));
  assert.ok(!canCancel({ ...order, fulfilment_status: 'dispatched' }));
  const cancelled = { ...order, order_status: 'cancelled', shipment: { status: 'packed' } };
  assert.ok(!canCancel(cancelled));
  assert.equal(orderLabel(cancelled), 'Cancelled');
});

import { historyPath, reorderLink } from '../src/api/orderHistory.js';
import { initialPack } from '../src/api/catalogue.js';

test('history combines search and filters before pagination', () => {
  assert.equal(historyPath(1, { status: 'all', payment: 'all', search: '' }), 'orders');
  assert.equal(historyPath(2, { status: 'cancelled', payment: 'cod', search: ' #TB-1 ' }),
    'orders?page=2&status=cancelled&payment=cod&search=%23TB-1');
});

test('buy again chooses the ordered variant from the current catalogue', () => {
  const plans = [{ id: 9, available: true }, { id: 12, available: true }];
  const link = new URL(reorderLink({ product_variant_id: 12 }), 'https://example.invalid');
  assert.equal(initialPack(plans, link.search).id, 12);
  plans[1].available = false;
  assert.equal(initialPack(plans, link.search).available, false);
  assert.equal(initialPack(plans, '?variant=99').id, 9);
});
