import test from 'node:test';
import assert from 'node:assert/strict';
import { engagementError, popupEnabled, readReviews, submitEngagement, visitorData } from '../src/api/engagement.js';

for (const [kind, path, status, state] of [
  ['enquiry', 'enquiries', 201, 'open'],
  ['review', 'products/biome-balance/reviews', 201, 'pending'],
  ['visitor', 'visitor-leads', 202],
  ['newsletter', 'newsletter/subscribe', 202],
  ['unsubscribe', 'marketing/unsubscribe', 200],
]) {
  test(kind + ' requires the matching API confirmation', async () => {
    const payload = { sample: true };
    await submitEngagement(kind, payload, { request(url, options) {
      assert.equal(url, path);
      assert.equal(options.method, 'POST');
      assert.deepEqual(options.data, payload);
      return { status, body: { success: true, data: { status: state } } };
    } });
    await assert.rejects(submitEngagement(kind, payload, {
      request: () => ({ status, body: { success: false } }),
    }));
  });
}

test('visitor consent is explicit and unchecked email is never sent', () => {
  const email = 'lead@example.invalid';
  assert.throws(() => visitorData('9876543210', false, true, email));
  assert.throws(() => visitorData('1234567890', true, false, email));
  assert.deepEqual(visitorData('+91 9876543210', true, false, email), { phone: '9876543210', sms_marketing: true });
  assert.deepEqual(visitorData('9876543210', true, true, email), {
    phone: '9876543210', sms_marketing: true, email, email_marketing: true,
  });
});

test('visitor popup only opens for an enabled setting', async () => {
  for (const flag of [true, false, 'false', undefined]) {
    assert.equal(await popupEnabled(undefined, { request: () => ({ body: { success: true, offer_enabled: flag } }) }), flag === true);
  }
});

test('approved review data keeps server totals and purchase verification', async () => {
  const data = { total_approved: 58, average_rating: 4.3, reviews: [
    { rating: 4, public_reply: 'Thank you', display_name: 'Member', verified_purchase: false, tags: [{name:'Skin'}], images: [{image_path:'a.jpg'}] },
  ] };
  const result = await readReviews(undefined, { request: () => ({ body: { success:true, data } }) });
  assert.equal(result.total, 58);
  assert.equal(result.entries[0].verified, false);
  assert.equal(result.entries[0].reply, 'Thank you');
  assert.deepEqual(result.entries[0].photos, ['a.jpg']);
  assert.deepEqual(result.entries[0].tags, ['Skin']);
});

test('form errors distinguish session, validation and rate limit failures', () => {
  assert.match(engagementError({status:401}), /sign in/);
  assert.match(engagementError({status:419}), /expired/);
  assert.match(engagementError({status:429}), /wait/);
  assert.equal(engagementError({status:422, errors:{email:['Invalid email']}}), 'Invalid email');
});

test('review attachments carry tags and CSRF without overriding the multipart boundary', async () => {
  const { createClient } = await import('../src/api/client.js');
  const api = createClient('https://example.invalid', {
    cookies: () => 'XSRF-TOKEN=sample',
    send: async (url, options) => {
      assert.equal(options.headers['X-XSRF-TOKEN'], 'sample');
      assert.equal(options.headers['Content-Type'], undefined);
      assert.equal(options.body.get('rating'), '4');
      assert.deepEqual(options.body.getAll('tags[]'), ['skin', 'digestion']);
      assert.equal(options.body.getAll('photos[]').length, 2);
      return Response.json({ success: true, data: { status: 'pending' } }, { status: 201 });
    },
  });
  const photo = new Blob(['sample'], { type: 'image/jpeg' });
  await submitEngagement('review', {
    rating: 4, display_name: 'Buyer', body: 'My experience', tags: ['skin', 'digestion'], photos: [photo, photo],
  }, api);
});

test('review photos use the API origin while historical assets keep their local paths', async () => {
  const data = { available_tags: [{name:'Skin', slug:'skin'}], reviews: [
    {tags: [], images: [{image_path:'a.jpg'}, {image_path:'/api/v1/review-photos/b.jpg'}]},
  ] };
  const result = await readReviews(undefined, { origin: 'https://example.invalid', request: () => ({body: {success:true,data}}) });
  assert.deepEqual(result.topics, data.available_tags);
  assert.deepEqual(result.entries[0].photos, ['a.jpg', 'https://example.invalid/api/v1/review-photos/b.jpg']);
});
