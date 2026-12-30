import { useEffect, useRef, useState } from 'react';
import { ArrowLeftIcon, ArrowRightIcon, ArrowUpRightIcon } from './ArrowIcon.jsx';

const REVIEWS_STORAGE_KEY = 'tb_shop_custom_reviews_v1';

// Summaries of the first three review pages, checked 14 December 2026.
// Stars and names follow the source; text is explicitly labelled as a summary.
const baseReviews = [
  { name: 'Shreyarani', stars: 4, text: 'Reported changes in energy, focus, mood and skin after a month.', tags: ['Digestion', 'Skin'], photos: ['shreyarani.jpeg'] },
  { name: 'Nimish', stars: 5, text: 'Noticed changes in gas, mood and productivity.', tags: ['Digestion', 'Bloating'], photos: ['nimish.png'] },
  { name: 'Ajithrt', stars: 5, text: 'Found the product helpful and described a positive experience.', tags: ['Digestion'], photos: ['ajithrt-01.jpg', 'ajithrt-02.jpg'] },
  { name: 'Pooja Kumari', stars: 5, text: 'Described a positive gut-health experience and changes after a week.', tags: ['Digestion'], photos: [] },
  { name: 'Shaveta', stars: 4, text: 'Described the supplement as gut-friendly.', tags: ['Digestion'], photos: [] },
  { name: 'Aishwarya', stars: 5, text: 'Reported fewer gut issues and recommended the product.', tags: ['Digestion'], photos: ['aishwarya-01.jpg', 'aishwarya-02.jpg'] },
  { name: 'Halideen', stars: 5, text: 'Reported digestive support and changes in energy and wellbeing.', tags: ['Digestion'], photos: [] },
  { name: 'Satyadeepa', stars: 5, text: 'Reported changes in mood, digestion and acne over time.', tags: ['Digestion', 'Skin'], photos: ['satyadeepa.png'] },
  { name: 'Saakshi', stars: 5, text: 'Reported more regular bowel movements after previously experiencing irregularity.', tags: ['Digestion'], photos: ['saakshi-01.jpg', 'saakshi-02.jpg'] },
  { name: 'Divya', stars: 5, text: 'Shared a positive experience and linked gut care with overall wellbeing.', tags: ['Digestion'], photos: ['divya.png'] },
  { name: 'S Ramkumar', stars: 5, text: 'Reported less bloating and changes in appetite and bowel movements.', tags: ['Digestion', 'Bloating'], photos: ['ramkumar.jpg'] },
  { name: 'Diya', stars: 5, text: 'Shared a positive recommendation for gut health.', tags: ['Digestion'], photos: [] },
];

const filters = ['All', 'With photos', 'Bloating', 'Digestion', 'Skin'];
const topicOptions = ['Digestion', 'Bloating', 'Skin'];
const ratingLabels = ['', 'Needs improvement', 'Fair', 'Good', 'Very good', 'Loved it'];
const pageSize = 4;

function loadCustomReviews() {
  try {
    const raw = localStorage.getItem(REVIEWS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function resolvePhotoSrc(photo) {
  if (photo.startsWith('data:') || photo.startsWith('http') || photo.startsWith('/')) {
    return photo;
  }
  return `/shop/review-images/${photo}`;
}

export default function ShopReviews({ onOpenImage }) {
  const [filter, setFilter] = useState('All');
  const [page, setPage] = useState(0);
  const [customReviews, setCustomReviews] = useState(loadCustomReviews);
  const [writeOpen, setWriteOpen] = useState(false);

  const [name, setName] = useState('');
  const [stars, setStars] = useState(5);
  const [hoverStars, setHoverStars] = useState(0);
  const [selectedTags, setSelectedTags] = useState(['Digestion']);
  const [text, setText] = useState('');
  const [photos, setPhotos] = useState([]);
  const [error, setError] = useState('');
  const [submittedSuccess, setSubmittedSuccess] = useState(false);

  const grid = useRef(null);
  const nameInputRef = useRef(null);

  const allReviews = [...customReviews, ...baseReviews];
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

  const toggleTag = (tag) => {
    setSelectedTags((prev) => {
      if (prev.includes(tag)) {
        return prev.length > 1 ? prev.filter((t) => t !== tag) : prev;
      }
      return [...prev, tag];
    });
  };

  const handlePhotoUpload = (e) => {
    const files = Array.from(e.target.files || []).slice(0, 2 - photos.length);
    files.forEach((file) => {
      if (!file.type.startsWith('image/')) return;
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setPhotos((prev) => (prev.length < 2 ? [...prev, reader.result] : prev));
        }
      };
      reader.readAsDataURL(file);
    });
    e.target.value = '';
  };

  const removePhoto = (index) => {
    setPhotos((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleSubmit = (e) => {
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

    const newReview = {
      id: `custom-${Date.now()}`,
      name: cleanName,
      stars,
      text: cleanText,
      tags: selectedTags.length > 0 ? selectedTags : ['Digestion'],
      photos,
      isUserSubmitted: true,
    };

    const nextCustom = [newReview, ...customReviews];
    setCustomReviews(nextCustom);
    try {
      localStorage.setItem(REVIEWS_STORAGE_KEY, JSON.stringify(nextCustom));
    } catch {
      // Ignore storage quota errors
    }

    setFilter('All');
    setPage(0);
    setName('');
    setStars(5);
    setHoverStars(0);
    setSelectedTags(['Digestion']);
    setText('');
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
              4.9<span>/5</span>
            </strong>
            <span className="sp-stars" aria-hidden="true">
              ★★★★★
            </span>
            <span>From {41 + customReviews.length} verified members</span>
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

        <div ref={grid} className="sp-review-grid" aria-live="polite" aria-label="Published customer review summaries">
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
              <div className="sp-review-person">
                <span aria-hidden="true">{r.name.charAt(0).toUpperCase()}</span>
                <div>
                  <strong>{r.name}</strong>
                  <small>{r.isUserSubmitted ? 'Member review · Third Biome' : 'Review summary · Third Biome'}</small>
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
                <p>Your review is now published at the top of the member reviews list.</p>
                <div className="sp-review-success-actions">
                  <button
                    type="button"
                    className="sp-review-submit"
                    onClick={() => setWriteOpen(false)}
                  >
                    View Published Review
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

                <div className="sp-review-field">
                  <label>Focus area</label>
                  <div className="sp-review-tag-picker" role="group" aria-label="Select focus areas">
                    {topicOptions.map((tag) => {
                      const active = selectedTags.includes(tag);
                      return (
                        <button
                          key={tag}
                          type="button"
                          className={`sp-review-tag-btn${active ? ' is-active' : ''}`}
                          aria-pressed={active}
                          onClick={() => toggleTag(tag)}
                        >
                          {tag}
                        </button>
                      );
                    })}
                  </div>
                </div>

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
                  <label>Photos (optional, up to 2)</label>
                  <div className="sp-review-upload-row">
                    {photos.map((photo, index) => (
                      <div className="sp-review-upload-preview" key={`upload-${index}`}>
                        <img src={photo} alt={`Uploaded preview ${index + 1}`} />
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
                        <input type="file" accept="image/*" onChange={handlePhotoUpload} />
                        <span>+ Add photo</span>
                      </label>
                    )}
                  </div>
                </div>

                {error && (
                  <p className="sp-review-error" role="alert">
                    {error}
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
                  <button type="submit" className="sp-review-submit">
                    Publish Review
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
