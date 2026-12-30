import { useState } from 'react';
import { contactFields, preferenceChanges } from '../api/account.js';

function Field({ name, label, value, type = 'text', optional = false, ...props }) {
  const [revealed, setRevealed] = useState(false);
  const isPassword = type === 'password';
  const effectiveType = isPassword && revealed ? 'text' : type;
  return (
    <label className="acc-field">
      <span>{label}{optional && ' (optional)'}</span>
      {isPassword ? (
        <div className="acc-pw-field-wrap">
          <input name={name} type={effectiveType} required={!optional} defaultValue={value ?? ''} {...props} />
          <button
            type="button"
            className="acc-pw-toggle"
            onClick={() => setRevealed((v) => !v)}
            aria-label={revealed ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}
          >
            {revealed ? 'Hide' : 'Show'}
          </button>
        </div>
      ) : (
        <input name={name} type={effectiveType} required={!optional} defaultValue={value ?? ''} {...props} />
      )}
    </label>
  );
}

function Security({ user, run }) {
  const [email, setEmail] = useState('');
  const [changed, setChanged] = useState(false);
  const [editingEmail, setEditingEmail] = useState(false);
  const [editingPassword, setEditingPassword] = useState(false);
  return (
    <section className="member-panel member-security">
      <div className="member-card-head">
        <div>
          <span className="acc-eyebrow">Security</span>
          <h2>Account security</h2>
        </div>
        <span className="sec-shield-pill">Protected · 12+ char password</span>
      </div>

      <div className="member-split-panel sec-grid">
        <div className="sec-block">
          <div className="sec-block-head">
            <span className="sec-icon" aria-hidden="true">
              <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                <rect x="2.5" y="4.5" width="19" height="15" rx="3.5" />
                <path d="M3.5 6.5 12 13l8.5-6.5" />
              </svg>
            </span>
            <div className="sec-head-copy">
              <h3>Login email</h3>
              <p>Current: <strong>{user?.email || 'Not set'}</strong></p>
            </div>
            {!editingEmail && (
              <button type="button" className="acc-btn-ghost sec-edit-btn" onClick={() => setEditingEmail(true)}>
                Edit
              </button>
            )}
          </div>

          {!editingEmail ? (
            <div className="sec-readonly-box">
              <span>Active email</span>
              <strong>{user?.email || 'Not set'}</strong>
            </div>
          ) : email ? (
            <form className="acc-form" onSubmit={run('email', async (api, fields) => {
              await api('profile/email/verify', 'POST', { new_email: email, otp: fields.get('otp') });
              setChanged(true);
              window.location.replace('/sign-in');
            })}>
              <p className="sec-hint">If eligible, a 6-digit code was sent to <strong>{email}</strong>. Sign in again after verification.</p>
              <Field name="otp" label="Verification code" inputMode="numeric" pattern="[0-9]{6}" autoComplete="one-time-code" />
              <div className="member-form-actions-inline">
                <button className="acc-btn-primary">Verify and change email</button>
                <button type="button" className="acc-btn-ghost" onClick={() => { setEmail(''); setEditingEmail(false); }}>Cancel</button>
              </div>
            </form>
          ) : (
            <form className="acc-form" onSubmit={run('email', async (api, fields) => {
              const data = Object.fromEntries(fields);
              await api('profile/email/request', 'POST', data);
              setEmail(data.new_email.trim());
            })}>
              <Field name="new_email" type="email" label="New email" placeholder="you@domain.com" maxLength={254} />
              <Field name="current_password" type="password" label="Current password" autoComplete="current-password" />
              <div className="member-form-actions-inline">
                <button className="acc-btn-primary">Send verification code</button>
                <button type="button" className="acc-btn-ghost" onClick={() => setEditingEmail(false)}>Cancel</button>
              </div>
            </form>
          )}
          {changed && <p role="status">Email changed. Please sign in again.</p>}
        </div>

        <div className="sec-block member-panel-divided">
          <div className="sec-block-head">
            <span className="sec-icon sec-icon-lock" aria-hidden="true">
              <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                <rect x="4" y="10.5" width="16" height="10" rx="3" />
                <path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" />
                <circle cx="12" cy="15.5" r="1.25" fill="currentColor" stroke="none" />
              </svg>
            </span>
            <div className="sec-head-copy">
              <h3>Password</h3>
              <p>Use at least 12 characters with a mix of words or symbols.</p>
            </div>
            {!editingPassword && (
              <button type="button" className="acc-btn-ghost sec-edit-btn" onClick={() => setEditingPassword(true)}>
                Edit
              </button>
            )}
          </div>

          {!editingPassword ? (
            <div className="sec-readonly-box">
              <span>Current password</span>
              <strong>••••••••••••</strong>
            </div>
          ) : (
            <form className="acc-form" onSubmit={run('password', async (api, fields, form) => {
              const data = Object.fromEntries(fields);
              if (data.password !== data.password_confirmation) throw new RangeError('Passwords do not match.');
              await api('profile/password', 'PUT', data);
              form.reset();
              setEditingPassword(false);
              return 'Password changed.';
            })}>
              <Field name="current_password" type="password" label="Current password" autoComplete="current-password" />
              <Field name="password" type="password" label="New password" minLength={12} placeholder="At least 12 characters" autoComplete="new-password" />
              <Field name="password_confirmation" type="password" label="Confirm password" autoComplete="new-password" />
              <div className="member-form-actions-inline">
                <button className="acc-btn-primary">Update password</button>
                <button type="button" className="acc-btn-ghost" onClick={() => setEditingPassword(false)}>Cancel</button>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}

function AddressBook({ user, addresses, refresh, run }) {
  const [editing, edit] = useState(null);
  const [uncertain, setUncertain] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(null);

  function change(path, method, message) {
    return run('addresses', async (api, fields) => {
      const data = fields ? contactFields(fields) : undefined;
      await api(path, method, data);
      edit(null);
      setUncertain(true);
      await refresh();
      setUncertain(false);
      return message;
    });
  }

  return (
    <section className="member-panel">
      <div className="member-card-head">
        <div>
          <span className="acc-eyebrow">Delivery</span>
          <h2>Delivery addresses</h2>
        </div>
        {!editing && addresses.length > 0 && (
          <button type="button" className="acc-btn-ghost" style={{ padding: '9px 16px', fontSize: 13 }} onClick={() => edit({ recipient_name: user.name, phone: user.phone })}>
            + Add address
          </button>
        )}
      </div>
      {uncertain ? <p>Changes saved. Refresh to see the latest addresses.</p> : editing ? (
        <form className="acc-form" onSubmit={change(editing.id ? 'addresses/' + editing.id : 'addresses', editing.id ? 'PATCH' : 'POST', 'Address saved.')}>
          <Field name="label" label="Label" placeholder="Home or work" value={editing.label} maxLength={50} optional />
          <Field name="recipient_name" label="Recipient name" value={editing.recipient_name} maxLength={150} />
          <Field name="phone" type="tel" label="Mobile number" value={editing.phone} />
          <Field name="address_line_1" label="Street address" value={editing.address_line_1} maxLength={255} />
          <Field name="address_line_2" label="Address line 2" value={editing.address_line_2} maxLength={255} optional />
          <Field name="landmark" label="Landmark" value={editing.landmark} maxLength={150} optional />
          <div className="acc-field-row">
            <Field name="city" label="City" value={editing.city} maxLength={100} />
            <Field name="state" label="State or union territory" value={editing.state} maxLength={100} />
          </div>
          <Field name="postal_code" label="PIN code" inputMode="numeric" maxLength={6} value={editing.postal_code} />
          <div className="member-form-actions-inline">
            <button className="acc-btn-primary">Save address</button>
            <button type="button" className="acc-btn-ghost" onClick={() => edit(null)}>Cancel</button>
          </div>
        </form>
      ) : !addresses.length ? (
        <div className="member-empty-orders member-empty-centered">
          <strong>No delivery address saved yet.</strong>
          <p>Your first saved address will automatically become your default.</p>
          <button type="button" className="acc-btn-primary" onClick={() => edit({ recipient_name: user.name, phone: user.phone })}>
            + Add address
          </button>
        </div>
      ) : (
        <div className="member-address-grid">
          {addresses.map(a => (
            <article key={a.id} className={`member-address-card${a.is_default ? ' is-default' : ''}`}>
              <div className="addr-card-head">
                <div className="addr-card-title">
                  <span className="addr-pin-icon" aria-hidden="true">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M12 21s-6.5-5.8-6.5-11a6.5 6.5 0 1 1 13 0c0 5.2-6.5 11-6.5 11Z" />
                      <circle cx="12" cy="10" r="2.2" />
                    </svg>
                  </span>
                  <strong>{a.label || 'Delivery Address'}</strong>
                  {a.is_default && <span className="trk-status-pill">Default</span>}
                </div>
                {a.postal_code && <span className="addr-pin-chip">PIN {a.postal_code}</span>}
              </div>

              <div className="addr-card-body">
                <div className="addr-recipient-row">
                  <p className="addr-recipient">{a.recipient_name}</p>
                  {a.phone && (
                    <p className="addr-phone-line">
                      <svg width="13.5" height="13.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.58 2.81.7A2 2 0 0 1 22 16.92Z" />
                      </svg>
                      <span>{a.phone}</span>
                    </p>
                  )}
                </div>
                <p className="addr-street">
                  {[a.address_line_1, a.address_line_2].filter(Boolean).join(', ')}
                </p>
                {a.landmark && <p className="addr-landmark">Landmark: {a.landmark}</p>}
                <p className="addr-region">
                  {[a.city, a.state].filter(Boolean).join(', ')}
                  {a.postal_code ? ` — ${a.postal_code}` : ''}
                </p>
              </div>

              <div className="addr-card-footer">
                <button type="button" className="addr-btn" onClick={() => edit(a)}>Edit</button>
                {!a.is_default && (
                  <button
                    type="button"
                    className="addr-btn addr-btn-default"
                    onClick={change('addresses/' + a.id + '/default', 'PUT', 'Default address updated.')}
                  >
                    Set as default
                  </button>
                )}
                <button
                  type="button"
                  className="addr-btn addr-btn-danger"
                  onClick={() => setConfirmDelete(a)}
                >
                  Delete
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {confirmDelete && (
        <div
          className="addr-modal-backdrop"
          role="presentation"
          onClick={(e) => {
            if (e.target === e.currentTarget) setConfirmDelete(null);
          }}
        >
          <div
            className="addr-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="addr-delete-title"
          >
            <span className="addr-modal-icon" aria-hidden="true">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 6h18" />
                <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                <path d="M10 11v6" />
                <path d="M14 11v6" />
              </svg>
            </span>
            <h3 id="addr-delete-title">Delete delivery address?</h3>
            <p className="addr-modal-desc">
              This will remove <strong>{confirmDelete.label || confirmDelete.recipient_name}</strong>
              {confirmDelete.address_line_1 ? ` (${confirmDelete.address_line_1})` : ''} from your saved addresses.
            </p>
            <div className="addr-modal-actions">
              <button
                type="button"
                className="acc-btn-ghost addr-modal-btn"
                onClick={() => setConfirmDelete(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="addr-modal-danger-btn"
                onClick={(event) => {
                  const targetId = confirmDelete.id;
                  setConfirmDelete(null);
                  change('addresses/' + targetId, 'DELETE', 'Address deleted.')(event);
                }}
              >
                Delete address
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export default function AccountSettings({ user, setUser, preferences, setPreferences, run, addresses, refresh, activeTab = 'profile' }) {
  const [editingProfile, setEditingProfile] = useState(false);
  const [editingPreferences, setEditingPreferences] = useState(false);

  if (activeTab === 'addresses') {
    return <AddressBook {...{ user, addresses, refresh, run }} />;
  }

  if (activeTab === 'security') {
    return <Security user={user} run={run} />;
  }

  return (
    <div className="member-split-panel">
      <section className="member-panel">
        <div className="member-card-head">
          <div>
            <span className="acc-eyebrow">Profile</span>
            <h2>Personal details</h2>
          </div>
          {!editingProfile && (
            <button type="button" className="acc-btn-ghost sec-edit-btn" onClick={() => setEditingProfile(true)}>
              Edit
            </button>
          )}
        </div>

        {!editingProfile ? (
          <div className="profile-readonly-list">
            <div className="sec-readonly-box">
              <span>Full name</span>
              <strong>{user.name || 'Not set'}</strong>
            </div>
            <div className="sec-readonly-box">
              <span>Mobile number</span>
              <strong>{user.phone || 'Not set'}</strong>
            </div>
            <div className="sec-readonly-box">
              <span>Email address</span>
              <strong>{user.email || 'Not set'}</strong>
            </div>
          </div>
        ) : (
          <form className="acc-form member-form-fill" onSubmit={run('profile', async (api, fields) => {
            const result = await api('profile', 'PATCH', contactFields(fields));
            setUser(result.customer);
            setEditingProfile(false);
            return 'Profile saved.';
          })}>
            <div className="member-form-fields">
              <Field name="name" label="Full name" value={user.name} autoComplete="name" maxLength={150} />
              <Field name="phone" label="Mobile number" type="tel" value={user.phone} autoComplete="tel" />
              <Field name="email" label="Email address" value={user.email} disabled />
            </div>
            <div className="member-form-footer member-form-actions-inline">
              <button className="acc-btn-primary">Save changes</button>
              <button type="button" className="acc-btn-ghost" onClick={() => setEditingProfile(false)}>Cancel</button>
            </div>
          </form>
        )}
      </section>

      <section className="member-panel member-panel-divided">
        <div className="member-card-head">
          <div>
            <span className="acc-eyebrow">Protocol</span>
            <h2>Preferences</h2>
          </div>
          {!editingPreferences && (
            <button type="button" className="acc-btn-ghost sec-edit-btn" onClick={() => setEditingPreferences(true)}>
              Edit
            </button>
          )}
        </div>

        {!editingPreferences ? (
          <div className="profile-readonly-list">
            <div className="sec-readonly-box">
              <span>T3B protocol status</span>
              <strong>
                {preferences.protocol_paused
                  ? 'Paused'
                  : 'Active'}
              </strong>
              <small>
                {preferences.protocol_paused
                  ? 'Resume your protocol whenever you’re ready.'
                  : 'You can pause your protocol at any time.'}
              </small>
            </div>
            <div className="sec-readonly-box">
              <span>Email offers &amp; product news</span>
              <strong>
                {preferences.email_marketing
                  ? 'Subscribed — Clinical & member updates on'
                  : 'Unsubscribed — Promotional emails turned off'}
              </strong>
              <small>
                {preferences.email_marketing
                  ? 'Includes clinical research notes, refill reminders, and member-only offers.'
                  : 'You will still receive essential order, shipping, and account security emails.'}
              </small>
            </div>
            <p className="member-pref-summary">
              <span className="member-pref-icon" aria-hidden="true">!</span>
              <span>Click Edit to pause your protocol or update email consent anytime.</span>
            </p>
          </div>
        ) : (
          <form className="acc-form member-form-fill" onSubmit={run('preferences', async (api, fields) => {
            const data = preferenceChanges(fields, preferences);
            if (!Object.keys(data).length) {
              setEditingPreferences(false);
              return 'No changes to save.';
            }
            setPreferences((await api('profile/preferences', 'PATCH', data)).preferences);
            setEditingPreferences(false);
            return 'Preferences saved.';
          })}>
            <div className="member-form-fields">
              <label className="member-pref-row">
                <input name="protocol_paused" type="checkbox" defaultChecked={preferences.protocol_paused} />
                <span>
                  <strong>Pause my T3B protocol</strong>
                  <small>Temporarily hold your daily gut-balance reminders.</small>
                </span>
              </label>
              <label className="member-pref-row">
                <input name="email_marketing" type="checkbox" defaultChecked={preferences.email_marketing} />
                <span>
                  <strong>Email me offers and product news</strong>
                  <small>Receive clinical updates, refills, and member offers.</small>
                </span>
              </label>
              <p className="member-pref-summary">
                <span className="member-pref-icon" aria-hidden="true">!</span>
                <span>Changes apply once saved. You can resume your protocol or update email consent anytime.</span>
              </p>
            </div>
            <div className="member-form-footer member-form-actions-inline">
              <button className="acc-btn-primary">Save preferences</button>
              <button type="button" className="acc-btn-ghost" onClick={() => setEditingPreferences(false)}>Cancel</button>
            </div>
          </form>
        )}
      </section>
    </div>
  );
}
