import { signupPhone } from './auth.js';

export function deliveryFields(address) {
  return {
    recipient: address?.recipient_name || '', recipientPhone: address?.phone || '',
    address: address?.address_line_1 || '', line2: address?.address_line_2 || '',
    landmark: address?.landmark || '', city: address?.city || '',
    state: address?.state || '', pincode: address?.postal_code || '',
  };
}

export function quoteRequest(form, addressId, discountPaise) {
  const contact = { name: form.fullName.trim(), email: form.email.trim(), phone: signupPhone(form.phone) };
  const address = addressId ? { delivery_address_id: Number(addressId) } : {
    delivery_address: {
      recipient_name: form.recipient?.trim() || contact.name,
      phone: form.recipientPhone?.trim() ? signupPhone(form.recipientPhone) : contact.phone,
      address_line_1: form.address.trim(), address_line_2: form.line2?.trim() || null,
      landmark: form.landmark.trim() || null, city: form.city.trim(),
      state: form.state.trim(), postal_code: form.pincode.trim(),
    },
  };
  return { contact, ...address, expected_discount_paise: discountPaise };
}

export function matchesQuote(quote, items, coupon, subtotal, now = Date.now()) {
  const { totals, items: lines, coupon: applied } = quote?.snapshot || {};
  const discount = coupon?.discount_paise ?? 0;
  return Boolean(quote?.id && Date.parse(quote.expires_at) > now &&
    totals?.currency === 'INR' && totals.delivery_method === 'standard' &&
    totals.shipping_paise === 0 && totals.subtotal_paise === Math.round(subtotal * 100) &&
    totals.discount_paise === discount && totals.payable_paise === totals.subtotal_paise - discount &&
    totals.payable_paise >= 100 && !coupon?.rejection && !applied?.rejection &&
    applied?.code === coupon?.code && lines?.length === items.length && items.length &&
    items.every(item => {
      const line = lines.find(row => row.product_variant_id === item.id);
      return item.available && !item.priceChanged && line?.quantity === item.qty &&
        line.price_paise === Math.round(item.price * 100) &&
        line.bottle_count === item.bottles && line.capsule_count === item.count;
    }));
}

export function quoteError(error) {
  if (error.reason === 'quote_expired') return 'Your checkout expired. Review the total and try again.';
  if (error.status === 429) return 'Please wait a minute before checking again.';
  if (error.status === 422) return Object.values(error.errors || {}).flat()[0] ||
    error.body?.message || 'Check your delivery details and cart.';
  if ([404, 409].includes(error.status)) return error.body?.message ||
    'Your checkout changed. Review the items, stock and coupon before placing your order again.';
  return 'Unable to verify checkout. Check your connection and try again.';
}
