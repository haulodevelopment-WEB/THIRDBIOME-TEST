import { useSubmission } from '../api/useSubmission.js';
import { useEffect, useRef, useState } from 'react';
import { ArrowLeftIcon, ArrowRightIcon, ArrowUpRightIcon } from './ArrowIcon.jsx';

const filters = ['All', 'With photos', 'Bloating', 'Digestion', 'Skin'];
const ratingLabels = ['', 'Needs improvement', 'Fair', 'Good', 'Very good', 'Loved it'];
const pageSize = 4;

function resolvePhotoSrc(photo) {
  if (photo.startsWith('data:') || photo.startsWith('http') || photo.startsWith('/')) {
    return photo;
  }
  return `/shop/review-images/${photo}`;
}

function PhotoPreview({ file, index }) {
  const [src, setSrc] = useState(null);
  useEffect(() => {
    const url = URL.createObjectURL(file);
    setSrc(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);
  return src && <img src={src} alt={`Uploaded preview ${index + 1}`} />;
}

export default function ShopReviews({ onOpenImage, reviews, summary }) {
  const [filter, setFilter] = useState('All');
  const [page, setPage] = useState(0);
  const [writeOpen, setWriteOpen] = useState(false);

  const [name, setName] = useState('');
  const [stars, setStars] = useState(5);
  const [hoverStars, setHoverStars] = useState(0);
  const [selectedTags, setSelectedTags] = useState([]);
  const [photos, setPhotos] = useState([]);
  const [text, setText] = useState('');
  const { error, setError, busy, send } = useSubmission();
  const [submittedSuccess, setSubmittedSuccess] = useState(false);

  const grid = useRef(null);
  const nameInputRef = useRef(null);

  const allReviews = reviews?.entries || [];
  const matching = allReviews.filter(
    (r) => filter === 'All' || (filter === 'With photos' ? r.photos.length > 0 : r.tags.includes(filter))
  );
  const pageCount = Math.max(1, Math.ceil(matching.length / pageSize));
  const cards = matching.slice(page * pageSize, (page + 1) * pageSize);

  const changePage = (value) => {
    setPage(value);
    grid.current?.scrollIntoView({
      block: 'start',
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    });
  };

  useEffect(() => {
    if (!writeOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setWriteOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    const timer = setTimeout(() => nameInputRef.current?.focus(), 40);
    return () => {
      clearTimeout(timer);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [writeOpen]);

  const openModal = () => {
    setError('');
    setSubmittedSuccess(false);
    setWriteOpen(true);
  };

  const topicOptions = reviews?.topics || [];
  const toggleTag = slug => setSelectedTags(current => current.includes(slug)
    ? current.filter(value => value !== slug) : [...current, slug]);

  const handlePhotoUpload = e => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (photos.length + files.length > 2) return setError('Choose up to two photos.');
    if (files.some(file => !['image/jpeg', 'image/png', 'image/webp'].includes(file.type) ||
      file.size > 2 * 1024 * 1024)) return setError('Choose JPEG, PNG or WebP photos up to 2 MB each.');
    setError('');
    setPhotos(current => [...current, ...files]);
  };
  const removePhoto = index => setPhotos(current => current.filter((_, i) => i !== index));

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleanName = name.trim();
    const cleanText = text.trim();

    if (!cleanName) {
      setError('Please enter your name.');
      return;
    }
    if (cleanText.length < 10) {
      setError('Please write at least 10 characters about your experience.');
      return;
    }

    if (!await send('review', { display_name: cleanName, body: cleanText, rating: stars, tags: selectedTags, photos })) return;
    setFilter('All');
    setPage(0);
    setName('');
    setStars(5);
    setHoverStars(0);
    setText('');
    setSelectedTags([]);
    setPhotos([]);
    setError('');
    setSubmittedSuccess(true);
  };

  const activeRating = hoverStars || stars;

  return (
    <section className="sp-section sp-reviews sp-reviews-expanded" id="reviews" aria-labelledby="reviews-title" data-reveal>
      <div className="sp-shell">
        <div className="sp-heading-row">
          <div className="sp-heading">
            <p className="sp-kicker">05 / REAL GUTS, REAL TALK</p>
            <h2 id="reviews-title">
              Real routines.<br />
              <em>Real experiences.</em>
            </h2>
          </div>
          <a className="sp-rating-panel" href="#reviews">
            <strong>
              {summary.average}<span>/5</span>
            </strong>
            <span className="sp-stars" aria-hidden="true">
              {summary.stars}
            </span>
            <span>{summary.caption}</span>
          </a>
        </div>

        <div className="sp-reviews-toolbar">
          <div className="sp-filters" aria-label="Filter reviews by topic">
            {filters.map((f) => (
              <button
                key={f}
                type="button"
                aria-pressed={filter === f}
                onClick={() => {
                  setFilter(f);
                  setPage(0);
                }}
              >
                {f === 'With photos' ? 'With photos' : f}
              </button>
            ))}
          </div>
          <button type="button" className="sp-write-review" onClick={openModal}>
            Write a review <ArrowUpRightIcon />
          </button>
        </div>

        <div ref={grid} className="sp-review-grid" aria-live="polite" aria-label="Approved reviews">
          {!cards.length && <p role="status">{!reviews ? 'Loading reviews…' : reviews.failed ? 'Reviews are unavailable right now.' : filter === 'All' ? 'No approved reviews yet.' : 'No matching reviews.'}</p>}
          {cards.map((r, idx) => (
            <article className="sp-review-card" key={r.id || `${r.name}-${idx}`}>
              <div className="sp-review-head">
                <div className="sp-stars" aria-label={`${r.stars} out of 5 stars`}>
                  {'★'.repeat(r.stars)}
                  {'☆'.repeat(5 - r.stars)}
                </div>
                <span className="sp-review-topic">{r.tags[0]}</span>
              </div>
              <p>{r.text}</p>
              {r.photos.length > 0 && (
                <div className="sp-review-photos">
                  {r.photos.map((photo, i) => {
                    const src = resolvePhotoSrc(photo);
                    return (
                      <button
                        className="sp-review-photo"
                        type="button"
                        key={`${photo.slice(0, 32)}-${i}`}
                        aria-label={`View photo ${i + 1} by ${r.name}`}
                        onClick={() =>
                          onOpenImage({
                            image: src,
                            title: `Photo ${i + 1} shared by ${r.name}`,
                          })
                        }
                      >
                        <img src={src} alt={`Customer photo ${i + 1} shared by ${r.name}`} loading="lazy" />
                      </button>
                    );
                  })}
                </div>
              )}
              {r.reply && (
                <p style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>
                  <strong>Third Biome replied</strong><br />{r.reply}
                </p>
              )}
              <div className="sp-review-person">
                <span aria-hidden="true">{r.name.charAt(0).toUpperCase()}</span>
                <div>
                  <strong>{r.name}</strong>
                  <small>{r.summary ? 'Review summary · Third Biome' : r.verified ? 'Verified purchase · Third Biome' : 'Member review · Third Biome'}</small>
                </div>
              </div>
            </article>
          ))}
        </div>

        <div className="sp-reviews-navigation">
          <p role="status">
            Showing {matching.length === 0 ? 0 : page * pageSize + 1}–{Math.min((page + 1) * pageSize, matching.length)} of{' '}
            {matching.length} selected reviews
          </p>
          <nav aria-label="Review pages">
            <button
              type="button"
              aria-label="Previous review page"
              disabled={page === 0}
              onClick={() => changePage(page - 1)}
            >
              <ArrowLeftIcon />
            </button>
            {Array.from({ length: pageCount }, (_, i) => (
              <button
                key={i}
                type="button"
                aria-label={`Review page ${i + 1}`}
                aria-current={page === i ? 'page' : undefined}
                onClick={() => changePage(i)}
              >
                {i + 1}
              </button>
            ))}
            <button
              type="button"
              aria-label="Next review page"
              disabled={page >= pageCount - 1}
              onClick={() => changePage(page + 1)}
            >
              <ArrowRightIcon />
            </button>
          </nav>
        </div>
      </div>

      {writeOpen && (
        <div
          className="sp-review-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="sp-write-review-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setWriteOpen(false);
          }}
        >
          <div className="sp-review-modal">
            <div className="sp-review-modal-head">
              <div>
                <p className="sp-review-modal-kicker">BIOME BALANCE · MEMBER REVIEW</p>
                <h3 id="sp-write-review-title">Share your gut reset experience</h3>
              </div>
              <button
                type="button"
                className="sp-review-modal-close"
                aria-label="Close review form"
                onClick={() => setWriteOpen(false)}
              >
                ×
              </button>
            </div>

            {submittedSuccess ? (
              <div className="sp-review-success">
                <div className="sp-review-success-badge" aria-hidden="true">✓</div>
                <h4>Thank you for your review!</h4>
                <p>Your review is awaiting approval.</p>
                <div className="sp-review-success-actions">
                  <button
                    type="button"
                    className="sp-review-submit"
                    onClick={() => setWriteOpen(false)}
                  >
                    Back to reviews
                  </button>
                  <button
                    type="button"
                    className="sp-review-cancel"
                    onClick={() => setSubmittedSuccess(false)}
                  >
                    Write Another
                  </button>
                </div>
              </div>
            ) : (
              <form className="sp-review-form" onSubmit={handleSubmit} noValidate>
                <div className="sp-review-field">
                  <label>Your rating</label>
                  <div className="sp-review-star-picker" role="group" aria-label="Select star rating">
                    {[1, 2, 3, 4, 5].map((value) => (
                      <button
                        key={value}
                        type="button"
                        className={`sp-review-star-btn${value <= activeRating ? ' is-filled' : ''}`}
                        aria-label={`${value} star${value > 1 ? 's' : ''}`}
                        aria-pressed={stars === value}
                        onMouseEnter={() => setHoverStars(value)}
                        onMouseLeave={() => setHoverStars(0)}
                        onClick={() => setStars(value)}
                      >
                        ★
                      </button>
                    ))}
                    <span className="sp-review-rating-text">
                      {activeRating}/5 · {ratingLabels[activeRating]}
                    </span>
                  </div>
                </div>

                <div className="sp-review-field">
                  <label htmlFor="sp-review-name">Your name</label>
                  <input
                    ref={nameInputRef}
                    id="sp-review-name"
                    type="text"
                    placeholder="e.g. Ananya R."
                    maxLength={60}
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (error) setError('');
                    }}
                    required
                  />
                </div>

                {topicOptions.length > 0 && (
                <div className="sp-review-field">
                  <label>Focus area</label>
                  <div className="sp-review-tag-picker" role="group" aria-label="Select focus areas">
                    {topicOptions.map(({ slug: tag, name: label }) => {
                      const active = selectedTags.includes(tag);
                      return (
                        <button
                          key={tag}
                          type="button"
                          className={`sp-review-tag-btn${active ? ' is-active' : ''}`}
                          aria-pressed={active}
                          onClick={() => toggleTag(tag)}
                        >
                          {label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                )}
                <div className="sp-review-field">
                  <label htmlFor="sp-review-text">Your experience</label>
                  <textarea
                    id="sp-review-text"
                    rows={4}
                    maxLength={500}
                    placeholder="How did Biome Balance feel over the first few weeks? Share changes in bloating, regularity, energy, or skin..."
                    value={text}
                    onChange={(e) => {
                      setText(e.target.value);
                      if (error) setError('');
                    }}
                    required
                  />
                  <span className="sp-review-char-count">{text.length}/500</span>
                </div>

                <div className="sp-review-field">
                  <label>Photos (optional, up to 2 · 2 MB each)</label>
                  <div className="sp-review-upload-row">
                    {photos.map((photo, index) => (
                      <div className="sp-review-upload-preview" key={`upload-${index}`}>
                        <PhotoPreview file={photo} index={index} />
                        <button
                          type="button"
                          aria-label={`Remove photo ${index + 1}`}
                          onClick={() => removePhoto(index)}
                        >
                          ×
                        </button>
                      </div>
                    ))}
                    {photos.length < 2 && (
                      <label className="sp-review-upload-btn">
                        <input type="file" multiple accept="image/jpeg,image/png,image/webp" onChange={handlePhotoUpload} />
                        <span>+ Add photo</span>
                      </label>
                    )}
                  </div>
                </div>

                {error && (
                  <p className="sp-review-error" role="alert">
                    {error} {error.includes('sign in') && <a href="/sign-in">Sign in</a>}
                  </p>
                )}

                <div className="sp-review-form-actions">
                  <button
                    type="button"
                    className="sp-review-cancel"
                    onClick={() => setWriteOpen(false)}
                  >
                    Cancel
                  </button>
                  <button type="submit" disabled={busy} className="sp-review-submit">
                    Submit Review
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
