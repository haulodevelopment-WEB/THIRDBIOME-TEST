import test from 'node:test';
import assert from 'node:assert/strict';
import { createClient } from '../src/api/client.js';

const origin = 'https://api.example.invalid';
const write = { method: 'POST', data: { quantity: 1 } };
const empty = () => new Response(null, { status: 204 });
const cookies = () => 'ADMIN-XSRF-TOKEN=ignore; XSRF-TOKEN=abc%3D';

test('rejects unsafe origins and paths before sending credentials', async () => {
  for (const url of ['http://api.example.invalid', origin + '/api', 'https://user@api.example.invalid']) {
    assert.throws(() => createClient(url));
  }
  const api = createClient(origin);
  for (const path of ['//other', '../admin', 'orders/%2e%2e/admin']) {
    await assert.rejects(api.request(path), TypeError);
  }
  await assert.rejects(api.request('cart', { orderToken: 'private' }), TypeError);
});

test('concurrent writes share initialization and use the latest customer cookie', async () => {
  let cookie = '';
  const calls = [];
  const api = createClient(origin, { cookies: () => cookie, send: async (url, options) => {
    calls.push([url, options]);
    if (url.endsWith('csrf-cookie')) cookie = cookies();
    return empty();
  } });
  await Promise.all([api.request('cart/items', write), api.request('cart/items', write)]);
  assert.equal(calls.length, 3);
  assert.equal(calls[0][0], origin + '/sanctum/csrf-cookie');
  assert.equal(calls[1][1].headers['X-XSRF-TOKEN'], 'abc=');
  assert.equal(calls[1][1].credentials, 'include');
  assert.equal(calls[1][1].redirect, 'error');
  cookie = 'XSRF-TOKEN=rotated';
  await api.request('cart/items', write);
  assert.equal(calls[3][1].headers['X-XSRF-TOKEN'], 'rotated');
});

test('419 never replays a write and renews on the next explicit attempt', async () => {
  const calls = [];
  const api = createClient(origin, { cookies, send: async url => {
    calls.push(url);
    return calls.length === 1 ? Response.json({}, { status: 419 }) : empty();
  } });
  await assert.rejects(api.request('cart/items', write), { status: 419 });
  assert.equal(calls.length, 1);
  await api.request('cart/items', write);
  assert.equal(calls[1], origin + '/sanctum/csrf-cookie');
  assert.equal(calls.length, 3);
});

test('preserves errors, reason and retry timing', async () => {
  for (const status of [401, 403, 404, 409, 422, 429, 500]) {
    const body = { reason: 'example', errors: { name: ['required'] } };
    const api = createClient(origin, { send: async () => Response.json(body,
      { status, headers: { 'Retry-After': '30' } }) });
    await assert.rejects(api.request('cart'), { status, reason: body.reason, errors: body.errors, retryAfter: '30' });
  }
});

test('network failure and missing cookies stop without resubmission', async () => {
  for (const offline of [true, false]) {
    let count = 0;
    const api = createClient(origin, { cookies: offline ? cookies : () => '', send: async () => {
      count++;
      if (offline) throw new TypeError();
      return empty();
    } });
    await assert.rejects(api.request('cart/items', write), { status: 0 });
    assert.equal(count, 1);
  }
});

test('rejects HTML and supports binary invoice headers', async () => {
  const api = createClient(origin, { send: async (url, options) =>
    options.headers['X-Order-Access-Token'] === 'guest'
      ? new Response('pdf', { headers: { 'Content-Disposition': 'attachment' } })
      : new Response('oops', { headers: { 'Content-Type': 'text/html' } }) });
  await assert.rejects(api.request('cart'), { status: 200 });
  const invoice = await api.request('orders/123/invoice', { binary: true, orderToken: 'guest' });
  assert.equal(invoice.headers.get('Content-Disposition'), 'attachment');
  assert.equal(invoice.body.size, 3);
});

test('a timed-out write is never automatically replayed', async () => {
  let calls = 0;
  const api = createClient(origin, { cookies, timeout: 15, send: (_, { signal }) => {
    calls++;
    return new Promise((_, reject) => signal.addEventListener('abort', () => reject(signal.reason)));
  } });
  await assert.rejects(api.request('orders', write), /timed out/);
  assert.equal(calls, 1);
});

test('deadline covers response decoding and preserves caller cancellation', async () => {
  const api = createClient(origin, { timeout: 20, send: async (_, { signal }) => ({
    ok: true, status: 200, headers: new Headers({ 'Content-Type': 'application/json' }),
    json: () => new Promise((_, reject) => signal.addEventListener('abort', () => reject(signal.reason))),
  }) });
  await assert.rejects(api.request('products'), /timed out/);
  const controller = new AbortController();
  const pending = api.request('products', { signal: controller.signal });
  controller.abort();
  await assert.rejects(pending, { name: 'AbortError' });
});
