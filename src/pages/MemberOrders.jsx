import { useRef, useState } from 'react';
import { canCancel, orderAction, orderLabel, reorderLink } from '../api/orderHistory.js';
import InvoiceView from './InvoiceView.jsx';

const date = value => value ? new Date(value).toLocaleDateString('en-IN', {
  day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata',
}) : '';
const label = value => String(value || '').replaceAll('_', ' ').replace(/^./, c => c.toUpperCase());

function Order({ order, updateOrder }) {
  const setChange = changes => updateOrder(order.order_number, changes);
  const [invoice, setInvoice] = useState(null);
  const [reason, setReason] = useState('');
  const [confirming, setConfirming] = useState(false);
  const [cancelPopup, setCancelPopup] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const lock = useRef(false);
  const packed = order.fulfilment_status === 'packed';

  async function run(action) {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setMessage('');
    try {
      const result = await orderAction(order.order_number, action, { reason });
      if (action === 'invoice') {
        setInvoice(result);
        setChange({ invoice_issued: true });
      } else {
        setChange({ ...result, cancellation_pending: result.cancellation_status === 'pending_review' });
        setConfirming(false);
        setReason('');
        if (result.order_status === 'cancelled') setMessage(result.refund_eligible
          ? 'Order cancelled. Your refund is under review.' : 'Order cancelled.');
      }
    } catch (error) {
      if (error.reason === 'cancellation_already_requested') {
        setChange({ cancellation_pending: true });
        setConfirming(false);
      } else setMessage(error instanceof RangeError ? error.message
        : [401, 419].includes(error.status) ? 'Please sign in again.'
        : action === 'invoice' ? 'Invoice unavailable. Refresh your orders and try again.'
        : 'Cancellation could not be confirmed. Refresh your orders to check the latest status.');
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }

  const [expanded, setExpanded] = useState(false);
  const shipment = order.shipment;
  const address = order.addresses?.shipping;
  const firstItem = order.items?.[0];
  const itemCount = order.items?.reduce((s, it) => s + (it.quantity || 1), 0) || 1;
  const money = new Intl.NumberFormat('en-IN', { style: 'currency', currency: order.currency });
  const events = [...(shipment?.tracking_events || [])].sort((a, b) => Date.parse(b.event_at) - Date.parse(a.event_at));
  return (
    <article className="amz-order-card">
      <div className="amz-order-meta">
        <div className="amz-meta-cols">
          <div className="amz-meta-product">
            <img
              src="/shop/product.jpeg"
              alt={firstItem?.product_name || 'Biome Balance'}
              className="amz-item-thumb"
            />
            <div>
              <span className="amz-meta-label">Product</span>
              <strong>
                {firstItem?.product_name || 'Biome Balance'}
                {itemCount > 1 ? ` × ${itemCount}` : ''}
              </strong>
            </div>
          </div>
          <div>
            <span className="amz-meta-label">Total</span>
            <div className="amz-total-row">
              <strong>{money.format(order.total_paise / 100)}</strong>
              {firstItem?.variant_name && (
                <span className="amz-pack-chip">{firstItem.variant_name}</span>
              )}
            </div>
          </div>
        </div>
        <div className="amz-meta-right">
          <div className="amz-order-id-wrap">
            <span>Order ID</span>
            <strong className="amz-order-id">#{order.order_number}</strong>
          </div>
          <div className="amz-status-actions">
            <span className={`trk-status-pill${order.order_status === 'cancelled' || order.cancellation_pending ? ' is-cancelled' : ''}`}>
              {orderLabel(order)}
            </span>
            <a href={reorderLink(firstItem)} className="acc-btn-primary amz-btn-sm amz-buy-again">
              Buy again
            </a>
          </div>
        </div>
      </div>

      <div className="amz-order-body">
        <div className="amz-order-item-row">
          <div className="amz-item-info">
            <strong>{address?.recipient_name ? `Ship To: ${address.recipient_name}` : 'Customer Order'}</strong>
            <span>
              {order.payment_method?.toUpperCase()} · Payment {label(order.payment_status)}
              {date(order.placed_at) ? ` · ${date(order.placed_at)}` : ''}
              {shipment?.courier_name ? ` · Courier: ${shipment.courier_name}` : ''}
              {shipment?.awb_number ? ` · AWB: ${shipment.awb_number}` : ''}
            </span>
          </div>
          <div className="amz-order-actions">
            <button
              type="button"
              className="acc-btn-ghost amz-btn-sm"
              onClick={() => setExpanded(v => !v)}
            >
              {expanded ? 'Hide details ↑' : 'Order details ↓'}
            </button>
            <a className="acc-btn-ghost amz-btn-sm" href={'/track-order?order=' + encodeURIComponent(order.order_number)}>
              Track order
            </a>
            {(order.invoice_issued || order.order_status !== 'cancelled') && (
              <button disabled={busy} className="acc-btn-ghost amz-btn-sm" onClick={() => run('invoice')}>
                View invoice
              </button>
            )}
            {canCancel(order) && !confirming && (
              <button disabled={busy} className="acc-btn-ghost amz-btn-sm" onClick={() => setConfirming(true)}>
                {packed ? 'Request cancellation' : 'Cancel order'}
              </button>
            )}
          </div>
        </div>

        {order.cancellation_pending && <p role="status" style={{ marginTop: 12 }}>Cancellation requested · Awaiting review</p>}
        {message && <p role="status" style={{ marginTop: 12 }}>{message}</p>}
        {confirming && (
          <form className="acc-form" style={{ marginTop: 14 }} onSubmit={event => { event.preventDefault(); setCancelPopup(true); }}>
            <p>{packed ? 'This order is packed. Our team will review your request.' : 'Confirming will cancel this order immediately.'}</p>
            <label className="acc-field">
              <span>Reason for cancellation</span>
              <input required minLength={3} maxLength={500} value={reason} disabled={busy} onChange={e => setReason(e.target.value)} />
            </label>
            <div className="member-form-actions-inline">
              <button type="button" disabled={busy} className="acc-btn-ghost amz-btn-sm" onClick={() => { setConfirming(false); setCancelPopup(false); }}>Keep order</button>
              <button type="submit" disabled={busy} className="acc-btn-primary amz-btn-sm">{packed ? 'Submit request' : 'Confirm cancellation'}</button>
            </div>
          </form>
        )}
        {cancelPopup && (
          <div
            className="addr-modal-backdrop"
            role="presentation"
            onClick={(e) => {
              if (e.target === e.currentTarget && !busy) setCancelPopup(false);
            }}
          >
            <div className="addr-modal" role="dialog" aria-modal="true" aria-labelledby={`cancel-title-${order.order_number}`}>
              <span className="addr-modal-icon" aria-hidden="true">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="9" />
                  <path d="M12 8v5" />
                  <circle cx="12" cy="16.5" r="0.8" fill="currentColor" stroke="none" />
                </svg>
              </span>
              <h3 id={`cancel-title-${order.order_number}`}>
                {packed ? 'Submit cancellation request?' : 'Cancel this order?'}
              </h3>
              <p className="addr-modal-desc">
                Order <strong>#{order.order_number}</strong> ({money.format(order.total_paise / 100)})
                {reason.trim() ? ` — “${reason.trim()}”` : ''}
                . {packed ? 'Our team will review your request.' : 'This action cannot be undone.'}
              </p>
              <div className="addr-modal-actions">
                <button
                  type="button"
                  className="acc-btn-ghost addr-modal-btn"
                  disabled={busy}
                  onClick={() => setCancelPopup(false)}
                >
                  Keep order
                </button>
                <button
                  type="button"
                  className="addr-modal-danger-btn"
                  disabled={busy}
                  onClick={() => {
                    setCancelPopup(false);
                    run('cancel');
                  }}
                >
                  {packed ? 'Yes, submit' : 'Yes, cancel'}
                </button>
              </div>
            </div>
          </div>
        )}
        {invoice && <InvoiceView invoice={invoice} close={() => setInvoice(null)} />}

        {expanded && (
          <div className="fk-tracker">
            {order.items.map((item, index) => (
              <div key={index} className="purchase-line" style={{ marginBottom: 8 }}>
                <span>{item.product_name} · {item.variant_name} × {item.quantity}</span>
                <strong>{money.format(item.line_total_paise / 100)}</strong>
              </div>
            ))}
            {address && (
              <div className="fk-address-bar" style={{ marginTop: 10 }}>
                <strong>Delivery address:</strong>{' '}
                {[address.recipient_name, address.address_line_1, address.address_line_2,
                  address.landmark, address.city, address.state, address.postal_code].filter(Boolean).join(', ')}
              </div>
            )}
            <div style={{ marginTop: 14 }}>
              <strong style={{ display: 'block', fontSize: 13.5, color: '#241932', marginBottom: 6 }}>Shipment updates</strong>
              {shipment ? (
                <>
                  <p style={{ margin: '0 0 8px', fontSize: 13, color: '#565b54' }}>
                    {[shipment.courier_name, shipment.awb_number, label(shipment.status)].filter(Boolean).join(' · ')}
                  </p>
                  {events.length > 0 && (
                    <ol style={{ margin: 0, paddingLeft: 18, fontSize: 13, color: '#4f465d' }}>
                      {events.map((event, index) => (
                        <li key={index}>{[event.title || label(event.status), event.location, date(event.event_at)].filter(Boolean).join(' · ')}</li>
                      ))}
                    </ol>
                  )}
                </>
              ) : (
                <p style={{ margin: 0, fontSize: 13, color: '#565b54' }}>No shipment updates for this order.</p>
              )}
            </div>
          </div>
        )}
      </div>
    </article>
  );
}

export default function MemberOrders({ hasHistory, orders, failed, reload, page, lastPage, setPage, filters, filterOrders, updateOrder }) {
  const { status: statusFilter, payment: paymentFilter, search: query } = filters;
  const [showAll, setShowAll] = useState(false);
  const filteredOrders = orders || [];
  const filtering = statusFilter !== 'all' || paymentFilter !== 'all' || query.length > 0;

  return (
    <section className="member-panel purchases">
      <div className="member-card-head">
        <div>
          <span className="acc-eyebrow">Recent orders</span>
          <h2>Order history &amp; tracking</h2>
        </div>
        <button className="acc-btn-ghost" disabled={!orders && !failed} onClick={reload}>
          {failed ? 'Try again' : 'Refresh'}
        </button>
      </div>
      {failed ? <p role="alert">We couldn’t load your orders. Please try again.</p>
        : !orders && !hasHistory && !filtering ? <p role="status">Loading your orders…</p>
        : hasHistory || filtering || orders?.length ? (
          <>
            <div className="orders-filter-bar" role="region" aria-label="Filter orders">
              <div className="orders-filter-pills" role="group" aria-label="Order status filter">
                {[
                  { id: 'all', label: 'All' },
                  { id: 'active', label: 'Active' },
                  { id: 'delivered', label: 'Delivered' },
                  { id: 'cancelled', label: 'Cancelled' },
                ].map(tab => (
                  <button
                    key={tab.id}
                    type="button"
                    aria-pressed={statusFilter === tab.id}
                    className={`orders-filter-pill${statusFilter === tab.id ? ' is-active' : ''}`}
                    onClick={() => filterOrders({ ...filters, status: tab.id })}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
              <div className="orders-filter-controls">
                <input
                  type="search" maxLength={150}
                  className="orders-filter-search"
                  value={query}
                  onChange={e => filterOrders({ ...filters, search: e.target.value })}
                  placeholder="Search Order ID or item…"
                  aria-label="Search orders"
                />
                <select
                  className="orders-filter-select"
                  value={paymentFilter}
                  onChange={e => filterOrders({ ...filters, payment: e.target.value })}
                  aria-label="Filter by payment method"
                >
                  <option value="all">All payments</option>
                  <option value="payu">PayU</option>
                  <option value="cod">COD</option>
                </select>
              </div>
            </div>
            {orders && lastPage > 1 && (
              <nav aria-label="Order history pages" className="purchase-actions">
                <button className="acc-btn-ghost" disabled={page <= 1} onClick={() => setPage(page - 1)}>Newer orders</button>
                <span aria-live="polite">Page {page} of {lastPage}</span>
                <button className="acc-btn-ghost" disabled={page >= lastPage} onClick={() => setPage(page + 1)}>Older orders</button>
              </nav>
            )}
            {!orders ? <p role="status">Loading your orders…</p> : filteredOrders.length ? (
              <>
                <div className="amz-order-list">
                  {(showAll ? filteredOrders : filteredOrders.slice(0, 3)).map(order => (
                    <Order key={order.order_number} order={order} updateOrder={updateOrder} />
                  ))}
                </div>
                {filteredOrders.length > 3 && (
                  <div className="orders-show-more-wrap">
                    <button
                      type="button"
                      className="acc-btn-ghost orders-show-more-btn"
                      onClick={() => setShowAll(v => !v)}
                    >
                      {showAll ? 'Show fewer orders ↑' : `Show all ${filteredOrders.length} orders ↓`}
                    </button>
                  </div>
                )}
              </>
            ) : (
              <div className="member-empty-orders" style={{ marginTop: 12 }}>
                <strong>No orders match your filter.</strong>
                <p>Try clearing the search or switching status/payment filters.</p>
                <button
                  type="button"
                  className="acc-btn-ghost amz-btn-sm"
                  onClick={() => { filterOrders({ status: 'all', payment: 'all', search: '' }); }}
                >
                  Clear filters
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="purchase-empty">
            <svg width="56" height="56" viewBox="0 0 56 56" fill="none" aria-hidden="true">
              <circle cx="28" cy="28" r="28" fill="#eee6f6" />
              <path d="M15 21l13-7 13 7v15l-13 7-13-7zM15 21l13 7 13-7M28 28v15M22 18l13 7v6" stroke="#744494" strokeWidth="2" strokeLinejoin="round"/>
            </svg>
            <h3>No orders yet</h3>
            <p>Orders placed with this account will appear here.</p>
            <a href="/products/biome-balance" className="acc-btn-primary">Shop Biome Balance →</a>
          </div>
        )}
    </section>
  );
}
