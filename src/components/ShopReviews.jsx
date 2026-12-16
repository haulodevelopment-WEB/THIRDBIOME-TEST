import { useRef, useState } from 'react';
import { ArrowLeftIcon, ArrowRightIcon, ArrowUpRightIcon } from './ArrowIcon.jsx';

const source = 'https://thirdbiome.com/products/biome-balance#reviews';
// Summaries of the first three review pages, checked 14 December 2026.
// Stars and names follow the source; text is explicitly labelled as a summary.
const reviews = [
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
const pageSize = 4;
export default function ShopReviews({ onOpenImage }) {
  const [filter, setFilter] = useState('All');
  const [page, setPage] = useState(0);
  const grid = useRef(null);
  const matching = reviews.filter(r => filter === 'All' || (filter === 'With photos' ? r.photos.length > 0 : r.tags.includes(filter)));
  const pageCount = Math.ceil(matching.length / pageSize);
  const cards = matching.slice(page * pageSize, (page + 1) * pageSize);
  const changePage = value => {
    setPage(value);
    grid.current?.scrollIntoView({ block: 'start', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  };
  return <section className="sp-section sp-reviews sp-reviews-expanded" id="reviews" aria-labelledby="reviews-title" data-reveal>
    <div className="sp-shell">
      <div className="sp-heading-row">
        <div className="sp-heading"><p className="sp-kicker">05 / REAL GUTS, REAL TALK</p><h2 id="reviews-title">Real routines.<br /><em>Real experiences.</em></h2></div>
        <a className="sp-rating-panel" href={source}><strong>4.9<span>/5</span></strong><span className="sp-stars" aria-hidden="true">★★★★★</span><span>From 41 verified members</span></a>
      </div>
      <div className="sp-reviews-toolbar"><div className="sp-filters" aria-label="Filter reviews by topic">{filters.map(f => <button key={f} type="button" aria-pressed={filter === f} onClick={() => { setFilter(f); setPage(0); }}>{f === 'With photos' ? 'With photos' : f}</button>)}</div><a className="sp-write-review" href={source}>Write a review <ArrowUpRightIcon /></a></div>
      <div ref={grid} className="sp-review-grid" aria-live="polite" aria-label="Published customer review summaries">{cards.map(r => <article className="sp-review-card" key={r.name}>
        <div className="sp-review-head">
          <div className="sp-stars" aria-label={`${r.stars} out of 5 stars`}>{'★'.repeat(r.stars)}{'☆'.repeat(5 - r.stars)}</div>
          <span className="sp-review-topic">{r.tags[0]}</span>
        </div>
        <p>{r.text}</p>
        {r.photos.length > 0 && <div className="sp-review-photos">{r.photos.map((photo,i) => <button className="sp-review-photo" type="button" key={photo} aria-label={`View photo ${i + 1} by ${r.name}`} onClick={() => onOpenImage({image:`/shop/review-images/${photo}`,title:`Photo ${i + 1} shared by ${r.name}`})}><img src={`/shop/review-images/${photo}`} alt={`Customer photo ${i + 1} shared by ${r.name}`} loading="lazy" /></button>)}</div>}
        <div className="sp-review-person"><span aria-hidden="true">{r.name.charAt(0)}</span><div><strong>{r.name}</strong><small>Review summary · Third Biome</small></div></div>
      </article>)}</div>
      <div className="sp-reviews-navigation"><p role="status">Showing {page * pageSize + 1}–{Math.min((page + 1) * pageSize, matching.length)} of {matching.length} selected reviews</p><nav aria-label="Review pages"><button type="button" aria-label="Previous review page" disabled={page === 0} onClick={() => changePage(page - 1)}><ArrowLeftIcon /></button>{Array.from({length:pageCount},(_,i) => <button key={i} type="button" aria-label={`Review page ${i + 1}`} aria-current={page === i ? 'page' : undefined} onClick={() => changePage(i)}>{i + 1}</button>)}<button type="button" aria-label="Next review page" disabled={page === pageCount - 1} onClick={() => changePage(page + 1)}><ArrowRightIcon /></button></nav></div>
    </div>
  </section>;
}
