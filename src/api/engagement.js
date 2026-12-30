import { customerApi } from './client.js';

const reviews = 'products/biome-balance/reviews';
const forms = {
  review: [reviews, 201, 'pending'],
  enquiry: ['enquiries', 201, 'open'],
  visitor: ['visitor-leads', 202],
  newsletter: ['newsletter/subscribe', 202],
  unsubscribe: ['marketing/unsubscribe', 200],
};

export async function submitEngagement(kind, data, api = customerApi()) {
  const [path, expected, state] = forms[kind];
  if (kind === 'review' && data.photos?.length) {
    const form = new FormData();
    form.set('rating', String(data.rating));
    form.set('body', data.body);
    form.set('display_name', data.display_name);
    for (const tag of data.tags) form.append('tags[]', tag);
    for (const photo of data.photos) form.append('photos[]', photo);
    data = form;
  }
  const { status, body } = await api.request(path, { method: 'POST', data, signal: AbortSignal.timeout(15000) });
  if (status !== expected || body?.success !== true || (state && body.data?.status !== state)) {
    throw new Error('Unexpected response');
  }
}

export function engagementError(e) {
  if (e.status === 401) return 'Please sign in to submit a review.';
  if (e.status === 419) return 'Your session expired. Refresh the page and try again.';
  if (e.status === 429) return 'Too many requests. Please wait a minute and try again.';
  if (e.status === 422) return Object.values(e.errors || {}).flat()[0] || 'Please check your details.';
  return 'We couldn’t confirm your request. Please check your connection.';
}

export async function popupEnabled(signal, api = customerApi()) {
  const { body } = await api.request('visitor-popup', { signal });
  return body?.success === true && body.offer_enabled === true;
}

export function visitorData(phone, smsConsent, emailConsent, email) {
  if (!smsConsent) throw new Error('Please agree to SMS updates or choose Maybe later.');
  const number = phone.replace(/[\s()-]/g, '').replace(/^\+?91(?=\d{10}$)/, '');
  if (!/^[6-9]\d{9}$/.test(number)) throw new Error('Enter a valid 10-digit Indian mobile number.');
  return { phone: number, sms_marketing: true,
    ...(emailConsent ? { email: email.trim(), email_marketing: true } : {}) };
}

export async function readReviews(signal, api = customerApi()) {
  const { body } = await api.request(reviews, { signal });
  const data = body?.data;
  if (!body?.success || !Array.isArray(data?.reviews)) throw new Error('Invalid reviews');
  return {
    topics: data.available_tags || [],
    total: data.total_approved, average: data.average_rating,
    entries: data.reviews.map(r => ({
      id: r.id, name: r.display_name || 'Member', text: r.body, reply: r.public_reply, stars: r.rating,
      summary: r.is_summary === true, verified: r.verified_purchase === true, tags: r.tags.map(t => t.name),
      photos: r.images.map(({ image_path: path }) =>
        path?.startsWith('/api/v1/review-photos/') ? api.origin + path : path).filter(Boolean),
    })),
  };
}
