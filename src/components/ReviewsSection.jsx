import { useEffect, useState } from 'react';
import { INITIAL_REVIEWS } from '../data/reviews.js';

const STORAGE_KEY = 'brighton_paw_care_reviews_v1';

export default function ReviewsSection() {
  const [reviews, setReviews] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      return Array.isArray(saved) && saved.length ? saved : INITIAL_REVIEWS;
    } catch {
      return INITIAL_REVIEWS;
    }
  });
  const [draft, setDraft] = useState({ author: '', pet: '', rating: 5, text: '' });

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(reviews)); } catch {}
  }, [reviews]);

  const addReview = (e) => {
    e.preventDefault();
    if (!draft.author.trim() || !draft.text.trim()) return;
    setReviews((prev) => [{ id: `r-${Date.now()}`, ...draft, rating: Number(draft.rating) }, ...prev]);
    setDraft({ author: '', pet: '', rating: 5, text: '' });
  };

  const avg = (reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length).toFixed(1);

  return (
    <section className="reviews-block" id="reviews">
      <div className="reviews-head">
        <div>
          <span className="tag">Client reviews</span>
          <h2 className="card-title">Trusted around Brighton</h2>
        </div>
        <div className="rating-pill">★ {avg} / 5 · {reviews.length} reviews</div>
      </div>
      <div className="grid reviews-grid">
        {reviews.map((r) => (
          <article className="card review-card" key={r.id}>
            <div className="top"><span className="stars">{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</span><span className="muted-sm">{r.pet || 'Pet owner'}</span></div>
            <p className="lead">&ldquo;{r.text}&rdquo;</p>
            <strong className="review-author">{r.author}</strong>
          </article>
        ))}
      </div>
      <form className="review-form" onSubmit={addReview}>
        <h3>Leave a review</h3>
        <div className="row2">
          <label>Your name<input required value={draft.author} onChange={(e) => setDraft({ ...draft, author: e.target.value })} /></label>
          <label>Pet &amp; breed<input placeholder="e.g. Luna (Tabby)" value={draft.pet} onChange={(e) => setDraft({ ...draft, pet: e.target.value })} /></label>
        </div>
        <label>Rating<select value={draft.rating} onChange={(e) => setDraft({ ...draft, rating: e.target.value })}><option value={5}>★★★★★ (5/5)</option><option value={4}>★★★★☆ (4/5)</option><option value={3}>★★★☆☆ (3/5)</option><option value={2}>★★☆☆☆ (2/5)</option><option value={1}>★☆☆☆☆ (1/5)</option></select></label>
        <label>Your experience<textarea required rows={3} value={draft.text} onChange={(e) => setDraft({ ...draft, text: e.target.value })} /></label>
        <button className="btn btn-secondary" type="submit">Publish review</button>
      </form>
    </section>
  );
}
