import { useStoreSettings } from '../api/useStoreSettings.js';
import { startPayment } from '../api/payments.js';
import { useEffect, useRef, useState } from 'react';
import { customerApi } from '../api/client.js';
import { formatINR } from '../utils/cartStore.js';
import Header from '../components/Header.jsx';

const label = value => value?.replaceAll('_', ' ');

export default function OrderConfirmation({ number, initial, resume }) {
  const store = useStoreSettings();
  const [order, setOrder] = useState(initial);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = 'Order details · Third Biome';
    if (initial) return;
    const controller = new AbortController();
    customerApi().request('orders/' + encodeURIComponent(number), { signal: controller.signal })
      .then(({ body }) => {
        if (body.data?.order_number !== number) throw new Error();
        setOrder(body.data);
      })
      .catch(() => { if (!controller.signal.aborted) setFailed(true); });
    return () => controller.abort();
  }, [number, initial]);

  const [working, setWorking] = useState(false);
  const [notice, setNotice] = useState('');
  const [attempt, setAttempt] = useState('unknown');
  const started = useRef(false);
  const lock = useRef(false);
  const cod = order?.payment_method === 'cod';
  const pending = order?.order_status === 'pending' && order?.payment_status === 'pending';

  async function payment() {
    if (lock.current || !pending) return;
    lock.current = true;
    setWorking(true);
    setNotice('');
    try {
      const result = await startPayment(order);
      if (!cod) setAttempt('pending');
      if (result) setOrder(current => ({ ...current, ...result }));
    } catch (error) {
      setAttempt('unknown');
      setNotice(error.reason === 'cod_confirmation_expired' ? 'The reservation expired.'
        : 'Could not confirm payment status. Refresh the status before trying again.');
    } finally {
      lock.current = false;
      setWorking(false);
    }
  }

  async function refreshStatus() {
    if (lock.current) return;
    lock.current = true;
    setWorking(true);
    try {
      const { body } = await customerApi().request('orders/' + encodeURIComponent(number) +
        '/payment-status', { signal: AbortSignal.timeout(12000) });
      if (body.data?.order_number !== number) throw new Error();
      setAttempt(body.data.latest_attempt?.status || null);
      setOrder(current => ({ ...current, ...body.data }));
      setNotice('');
    } catch {
      setAttempt('unknown');
      setNotice('Unable to check status. Try again shortly.');
    } finally {
      lock.current = false;
      setWorking(false);
    }
  }

  useEffect(() => {
    if (!pending || started.current) return;
    started.current = true;
    // Only a newly placed order starts payment. Returns and reloads are read-only.
    if (initial && !resume) payment();
    else refreshStatus();
  }, [pending, initial, resume]);

  useEffect(() => {
    if (!pending || cod || attempt === 'failed') return;
    let checks = 0;
    const timer = setInterval(() => {
      if (!document.hidden && !lock.current) {
        refreshStatus();
        if (++checks >= 6) clearInterval(timer);
      }
    }, 10000);
    return () => clearInterval(timer);
  }, [pending, cod, attempt]);

  const address = order?.addresses?.shipping;
  return (
    <div className="checkout-page">
      <Header shopPage />
      <main className="co-main co-shell">
        <section className="co-confirmation" aria-live="polite">
          {failed ? <p>Couldn’t load this order. <a href="/account">Go to your account</a></p>
            : !order ? <p>Loading order…</p> : <>
              <div className="co-confirm-mascot">
                <img
                  src="/shop/product.jpeg"
                  alt="Biome Balance Postbiotic"
                  className="co-confirm-product-img"
                />
              </div>
              <span className="co-confirm-pill">ORDER · {order.order_number}</span>
              <h1>{order.order_status === 'confirmed' ? 'Order confirmed' : pending ? 'Order received' : 'Order details'}</h1>
              <p>Order status · {label(order.order_status)}<br />
                {order.payment_method === 'cod' ? 'Cash on delivery' : 'PayU'} · Payment {label(order.payment_status)}
              </p>
              {cod && order.order_status === 'confirmed' && order.payment_status === 'pending' &&
                <p>Pay {formatINR(order.total_paise / 100)} on delivery.</p>}
              {order.order_status === 'confirmed' && store.checkout?.order_confirmation_note && <p>{store.checkout.order_confirmation_note}</p>}
              {notice && <p role="alert">{notice}</p>}
              {pending && <>
                {!cod && attempt === 'failed' && <p>The payment failed. Retry on this order.</p>}
                {!cod && attempt === 'pending' && <p>Waiting for PayU verification. Please don’t pay again.</p>}
                <div className="co-confirm-actions">
                  {(attempt !== 'unknown' && (cod || !attempt || attempt === 'failed')) && (
                    <button type="button" className="co-confirm-btn" disabled={working} onClick={payment}>
                      {cod ? 'Confirm cash on delivery' : attempt === 'failed' ? 'Retry PayU test payment' : 'Continue to PayU sandbox'}
                    </button>
                  )}
                  <button type="button" className="co-confirm-link" disabled={working} onClick={refreshStatus}>
                    {working ? 'Checking…' : 'Refresh status'}
                  </button>
                </div>
              </>}
              <div className="co-confirm-meta">
                <div><span>Deliver to</span><strong>{address?.recipient_name}</strong>
                  {[address?.address_line_1, address?.address_line_2, address?.landmark, address?.city, address?.state, address?.postal_code].filter(Boolean).join(', ')}
                </div>
                <div><span>Items</span>{order.items.map(item => (
                  <strong key={item.product_variant_id}>{item.quantity} × {item.product_name} · {item.variant_name}</strong>
                ))}</div>
                <div><span>Order total</span><strong>{formatINR(order.total_paise / 100)}</strong>
                  {order.discount_paise > 0 && <span>Discount included · {formatINR(order.discount_paise / 100)}</span>}
                  <span>Shipping · {formatINR(order.shipping_paise / 100)}</span>
                </div>
              </div>
              <a className="co-confirm-link" href="/account#orders">View my orders →</a>
              <a className="co-confirm-btn" href="/products/biome-balance">Continue shopping →</a>
            </>}
        </section>
      </main>
    </div>
  );
}
