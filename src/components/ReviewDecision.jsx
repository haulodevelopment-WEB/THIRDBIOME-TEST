import { useEffect, useState } from 'react';
import { customerApi } from '../api/client.js';
import { useCustomer } from '../api/useCustomer.js';

const seen = new Set();

export default function ReviewDecision({ onUpdate }) {
  const { user } = useCustomer();
  const [notice, show] = useState(null);

  useEffect(() => {
    if (!user?.id) return;
    const controller = new AbortController();
    const { signal } = controller;
    let last = 0;
    let busy = false;
    async function check(event) {
      if (document.hidden || busy || (event?.type !== 'focus' && Date.now() - last < 30000)) return;
      busy = true;
      last = Date.now();
      try {
        const { body } = await customerApi().request('products/biome-balance/review-decisions', { signal });
        if (signal.aborted || document.hidden) return;
        if (body.customer_id !== user.id) return show(null);
        const keys = [];
        for (const item of body.data) {
          const key = ['review', user.id, item.id, item.status, item.moderated_at].join('.');
          if (seen.has(key)) continue;
          try { if (localStorage.getItem(key)) continue; } catch { /* private browsing */ }
          keys.push({ key, status: item.status });
        }
        if (!keys.length) return;
        show(keys);
        onUpdate(value => value + 1);
      } catch (error) {
        if (!signal.aborted && error.status === 401) show(null);
      } finally {
        busy = false;
      }
    }
    check();
    // Background polling would keep an idle customer session alive.
    for (const type of ['focus', 'pointerdown', 'keydown', 'scroll']) {
      window.addEventListener(type, check, { passive: true, signal });
    }
    return () => controller.abort();
  }, [user, onUpdate]);

  useEffect(() => {
    if (!notice) return;
    for (const { key } of notice) {
      seen.add(key);
      try { localStorage.setItem(key, '1'); } catch { /* in-memory fallback */ }
    }
    const timer = setTimeout(() => show(null), 5000);
    return () => clearTimeout(timer);
  }, [notice]);

  if (!notice) return null;
  const approved = notice.filter(item => item.status === 'approved').length;
  return <aside className="sp-review-notice">
    <button type="button" onClick={() => show(null)}>Close ×</button>
    <div role="status">
      <strong>Biome Balance review update</strong>
      <p>{notice.length > 1 ? approved + ' approved, ' + (notice.length - approved) + ' rejected.'
        : approved ? 'Your review was approved and published. Thank you!'
          : 'Your review was rejected and won’t appear on the product page.'}</p>
    </div>
  </aside>;
}
