import test from 'node:test';
import assert from 'node:assert/strict';
import { readCart } from '../src/api/cart.js';

function fixture(...responses) {
  let time = 10000;
  const calls = [];
  const values = new Map();
  const api = {
    origin: 'https://example.test',
    async request(path, { method = 'GET' }) {
      calls.push([path, method, time]);
      const response = responses.shift();
      if (response instanceof Error) throw response;
      return response;
    },
  };
  const storage = () => ({ getItem: k => values.get(k), setItem: (k, v) => values.set(k, v) });
  const read = (store = storage) => readCart(api, store, () => time, async ms => { time += ms; });
  return { read, calls, values };
}
const limited = Object.assign(new Error('Limited'), { status: 429, retryAfter: '2' });

test('cart reads respect Retry-After and recover without replaying mutations', async () => {
  const { read, calls } = fixture(limited, 'saved cart');
  assert.equal(await read(), 'saved cart');
  assert.deepEqual(calls, [['cart', 'GET', 10000], ['cart', 'GET', 12250]]);
});

test('a second limit stops retries and next page respects the saved deadline', async () => {
  const { read, calls, values } = fixture(limited, limited, 'saved cart');
  await assert.rejects(read(), limited);
  assert.equal(calls.length, 2);
  assert.deepEqual([...values.values()], ['14500']);
  assert.equal(await read(), 'saved cart');
  assert.equal(calls[2][2], 14500);
});

test('blocked storage still permits automatic recovery', async () => {
  const { read } = fixture(limited, 'saved cart');
  assert.equal(await read(() => { throw new Error('blocked'); }), 'saved cart');
});

test('other errors and invalid cooldowns do not trigger retries', async () => {
  for (const [status, retryAfter] of [[500, '1'], [429, null], [429, 'bad'], [429, '99999']]) {
    const error = Object.assign(new Error(), { status, retryAfter });
    const { read, calls } = fixture(error);
    await assert.rejects(read(), error);
    assert.equal(calls.length, 1);
  }
});
