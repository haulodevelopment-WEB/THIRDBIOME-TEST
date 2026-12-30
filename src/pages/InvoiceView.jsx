import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { formatINR } from '../utils/cartStore.js';
import logo from '../assets/images/Brand-LOGO.webp';

function Address({ title, value }) {
  if (!value) return null;
  return (
    <div className="inv-address-card">
      <strong className="inv-address-title">{title}</strong>
      <p>
        {[value.recipient_name, value.address_line_1, value.address_line_2,
          value.landmark, value.city, value.state, value.postal_code, value.country_code].filter(Boolean).join(', ')}
      </p>
    </div>
  );
}

export default function InvoiceView({ invoice, close }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    el.showModal();
    return () => el.close();
  }, []);
  const issuedDate = new Date(invoice.issued_at).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'Asia/Kolkata',
  });
  const paymentLabel = `${invoice.payment_method.toUpperCase()} · Payment ${invoice.payment_status.replaceAll('_', ' ')}`;

  return createPortal(
    <dialog ref={ref} className="member-invoice" aria-labelledby="invoice-title" onCancel={close}>
      <div className="inv-top-accent" aria-hidden="true" />
      <button type="button" className="inv-close-icon" onClick={close} aria-label="Close invoice">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
          <path d="M18 6 6 18M6 6l12 12" />
        </svg>
      </button>

      <header className="inv-doc-header">
        <div className="inv-seller-block">
          <img src={logo} alt="" className="inv-seller-logo" />
          <div>
            <strong className="inv-seller-name">{invoice.seller.name}</strong>
            {invoice.seller.gst_number && <p className="inv-seller-meta">GSTIN {invoice.seller.gst_number}</p>}
            <p className="inv-seller-meta">
              {invoice.seller.address || 'Peelamedu, Coimbatore - 641004, Tamil Nadu, India'}
            </p>
            <p className="inv-seller-meta">{invoice.seller.email || 'support@thirdbiome.com'}</p>
          </div>
        </div>
        <div className="inv-doc-title-block">
          <span className="inv-doc-badge">INVOICE</span>
          <h2 id="invoice-title">{invoice.invoice_number}</h2>
        </div>
      </header>

      <div className="inv-meta-grid">
        <div className="inv-meta-cell">
          <span>Invoice No.</span>
          <strong>{invoice.invoice_number}</strong>
        </div>
        <div className="inv-meta-cell">
          <span>Order No.</span>
          <strong>{invoice.order_number}</strong>
        </div>
        <div className="inv-meta-cell">
          <span>Issue Date</span>
          <strong>{issuedDate}</strong>
        </div>
        <div className="inv-meta-cell">
          <span>Payment Status</span>
          <strong>{paymentLabel}</strong>
        </div>
      </div>

      <div className="inv-address-grid">
        <Address title="Bill to" value={invoice.addresses?.billing} />
        <Address title="Deliver to" value={invoice.addresses?.shipping} />
      </div>

      <div className="inv-sheet">
        <div className="inv-table">
          <div className="inv-table-head" aria-hidden="true">
            <span>Item</span>
            <span>Qty</span>
            <span>Unit Price</span>
            <span>Amount</span>
          </div>
          {invoice.items.map((item, i) => (
            <div className="inv-table-row" key={i}>
              <div className="inv-item-cell">
                <strong>{item.product_name}</strong>
                {item.variant_name && <small>{item.variant_name}</small>}
              </div>
              <span className="inv-cell-num" data-label="Qty">{item.quantity}</span>
              <span className="inv-cell-num" data-label="Unit Price">{formatINR(item.unit_price_paise / 100)}</span>
              <strong className="inv-cell-total" data-label="Amount">{formatINR(item.line_total_paise / 100)}</strong>
            </div>
          ))}
        </div>

        <div className="inv-totals">
          {[['Subtotal', invoice.subtotal_paise], ['Discount', -invoice.discount_paise], ['Shipping', invoice.shipping_paise],
            ['COD fee', invoice.cod_fee_paise], ['Total', invoice.total_paise]].map(([label, amount]) =>
            (amount || label === 'Shipping' || label === 'Total') ? (
              <div key={label} className={`purchase-line inv-summary-row${label === 'Total' ? ' is-grand' : ''}`}>
                <span>{label}</span>
                <strong>{formatINR(amount / 100)}</strong>
              </div>
            ) : null)}
        </div>
      </div>

      {invoice.seller.invoice_footer && <p className="inv-seller-meta">{invoice.seller.invoice_footer}</p>}
      <footer className="inv-footer">
        <p className="inv-payment-pill">{paymentLabel}</p>
        <div className="purchase-actions">
          <button className="acc-btn-primary" onClick={() => window.print()}>Print / Save PDF</button>
          <button className="acc-btn-ghost" onClick={close}>Close</button>
        </div>
      </footer>
    </dialog>, document.body);
}
