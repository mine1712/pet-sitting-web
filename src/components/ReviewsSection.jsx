import { useEffect, useState } from 'react';
import { INITIAL_REVIEWS } from '../data/reviews.js';
import { supabase } from '../lib/supabase.js';

const STORAGE_KEY = 'brighton_paw_care_reviews_v1';

export default function ReviewsSection() {
  const [reviews, setReviews] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      return Array.isArray(saved) && saved.length ? saved : INITIAL_REVIEWS;
    } catch { return INITIAL_REVIEWS; }
  });
  const [draft, setDraft] = useState({ author: '', pet: '', rating: 5, text: '' });
  const [saving, setSaving] = useState(false);

  const fetchReviews = async () => {
    const { data, error } = await supabase.from('reviews').select('*').order('created_at', { ascending: false });
    if (!error && Array.isArray(data) && data.length) {
      setReviews(data);
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); } catch {}
    }
  };

  useEffect(() => {
    fetchReviews();
    const ch = supabase.channel('reviews-live').on('postgres_changes', { event: '*', schema: 'public', table: 'reviews' }, fetchReviews).subscribe();
    return () => { supabase.removeChannel(ch); };
  }, []);

  const addReview = async (e) => {
    e.preventDefault();
    if (!draft.author.trim() || !draft.text.trim()) return;
    setSaving(true);
    const payload = { author: draft.author.trim(), pet: draft.pet.trim() || null, rating: Number(draft.rating), text: draft.text.trim() };
    const { data, error } = await supabase.from('reviews').insert(payload).select().single();
    setSaving(false);
    if (!error && data) setReviews((p) => [data, ...p]);
    else setReviews((p) => { const n = [{ id: `r-${Date.now()}`, ...payload, pet: payload.pet || 'Pet owner' }, ...p]; try { localStorage.setItem(STORAGE_KEY, JSON.stringify(n)); } catch {} return n; });
    setDraft({ author: '', pet: '', rating: 5, text: '' });
  };

  const avg = (reviews.reduce((a, r) => a + Number(r.rating || 5), 0) / Math.max(reviews.length, 1)).toFixed(1);

  return (
    <section className="reviews-block" id="reviews">
      <div className="reviews-head">
        <div><span className="tag">Client reviews</span><h2 className="card-title">Trusted around Brighton</h2></div>
        <div className="rating-pill">★ {avg} / 5 · {reviews.length} reviews</div>
      </div>
      <div className="grid reviews-grid">
        {reviews.map((r) => (
          <article className="card review-card" key={r.id}>
            <div className="top"><span className="stars">{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</span><span className="muted-sm">{r.pet || 'Pet owner'}</span></div>
            <p className="lead">&ldquo;{r.text}&rdquo;</p><strong className="review-author">{r.author}</strong>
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
        <button className="btn btn-secondary" type="submit" disabled={saving}>{saving ? 'Publishing...' : 'Publish review'}</button>
      </form>
    </section>
  );
}
