// Share the server's cooldown across page navigations, never the cart itself.
export async function readCart(api, storage = () => window.localStorage, now = Date.now,
  wait = ms => new Promise(resolve => setTimeout(resolve, ms))) {
  const key = 'thirdbiome_cart_retry:' + api.origin;
  let retryAt = 0;
  try { retryAt = Number(storage().getItem(key)); } catch { /* Storage is optional. */ }

  for (let attempt = 0; ; attempt++) {
    const delay = retryAt - now();
    if (delay > 0 && delay <= 61000) await wait(delay);
    try {
      return await api.request('cart', { signal: AbortSignal.timeout(15000) });
    } catch (error) {
      const seconds = Number(error.retryAfter);
      if (error.status !== 429 || !Number.isInteger(seconds) || seconds < 1 || seconds > 60) throw error;
      retryAt = now() + seconds * 1000 + 250;
      try { storage().setItem(key, String(retryAt)); } catch { /* Still wait in this tab. */ }
      if (attempt) throw error;
    }
  }
}
