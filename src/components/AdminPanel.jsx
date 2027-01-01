import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase.js';

export default function AdminPanel() {
  const [session, setSession] = useState(null);
  const [loadingAuth, setLoadingAuth] = useState(true);
  const [creds, setCreds] = useState({ email: '', password: '' });
  const [authError, setAuthError] = useState('');
  const [bookings, setBookings] = useState([]);
  const [blocked, setBlocked] = useState([]);
  const [blockForm, setBlockForm] = useState({ date: '', reason: '' });
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session || null);
      setLoadingAuth(false);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_ev, nextSession) => {
      setSession(nextSession || null);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  const loadData = async () => {
    setBusy(true);
    const [bRes, dRes] = await Promise.all([
      supabase.from('bookings').select('*').order('created_at', { ascending: false }),
      supabase.from('blocked_dates').select('*').order('date', { ascending: true }),
    ]);
    if (!bRes.error) setBookings(bRes.data || []);
    if (!dRes.error) setBlocked(dRes.data || []);
    setBusy(false);
  };

  useEffect(() => {
    if (session) loadData();
  }, [session]);

  const signIn = async (e) => {
    e.preventDefault();
    setAuthError('');
    setBusy(true);
    const { error } = await supabase.auth.signInWithPassword(creds);
    setBusy(false);
    if (error) setAuthError(error.message);
  };

  const signOut = () => supabase.auth.signOut();

  const updateStatus = async (id, status) => {
    const { error } = await supabase.from('bookings').update({ status }).eq('id', id);
    if (!error) setBookings((prev) => prev.map((b) => (b.id === id ? { ...b, status } : b)));
  };

  const deleteBooking = async (id) => {
    const { error } = await supabase.from('bookings').delete().eq('id', id);
    if (!error) setBookings((prev) => prev.filter((b) => b.id !== id));
  };

  const addBlockedDate = async (e) => {
    e.preventDefault();
    if (!blockForm.date) return;
    const { data, error } = await supabase
      .from('blocked_dates')
      .upsert({ date: blockForm.date, reason: blockForm.reason.trim() || 'Booked / unavailable' }, { onConflict: 'date' })
      .select()
      .single();
    if (!error && data) {
      setBlocked((prev) => [...prev.filter((d) => d.date !== data.date), data].sort((a, b) => a.date.localeCompare(b.date)));
      setBlockForm({ date: '', reason: '' });
    }
  };

  const removeBlockedDate = async (id) => {
    const { error } = await supabase.from('blocked_dates').delete().eq('id', id);
    if (!error) setBlocked((prev) => prev.filter((d) => d.id !== id));
  };

  if (loadingAuth) return <p className="lead">Checking session...</p>;

  if (!session) {
    return (
      <form onSubmit={signIn}>
        <span className="tag">Private access</span>
        <h2>Admin login</h2>
        <label>Email<input required type="email" value={creds.email} onChange={(e) => setCreds({ ...creds, email: e.target.value })} /></label>
        <label>Password<input required type="password" value={creds.password} onChange={(e) => setCreds({ ...creds, password: e.target.value })} /></label>
        {authError && <p className="lead">{authError}</p>}
        <button className="btn" type="submit" disabled={busy}>{busy ? 'Signing in...' : 'Sign in'}</button>
      </form>
    );
  }

  return (
    <section className="reviews-block">
      <div className="reviews-head">
        <div>
          <span className="tag">Brighton Paw Care</span>
          <h2 className="card-title">Admin panel</h2>
        </div>
        <div className="inline-add">
          <button className="btn btn-secondary" type="button" onClick={loadData} disabled={busy}>Refresh</button>
          <button className="btn btn-secondary" type="button" onClick={signOut}>Sign out</button>
        </div>
      </div>

      <form className="review-form" onSubmit={addBlockedDate}>
        <h3>Block calendar date</h3>
        <div className="row2">
          <label>Date<input required type="date" value={blockForm.date} onChange={(e) => setBlockForm({ ...blockForm, date: e.target.value })} /></label>
          <label>Reason (optional)<input placeholder="e.g. Fully booked or personal day" value={blockForm.reason} onChange={(e) => setBlockForm({ ...blockForm, reason: e.target.value })} /></label>
        </div>
        <button className="btn" type="submit">Block date</button>
        <div className="slot-list">
          {blocked.map((d) => (
            <span className="slot-chip" key={d.id}>
              {d.date} · {d.reason}
              <button type="button" aria-label={`Unblock ${d.date}`} onClick={() => removeBlockedDate(d.id)}>×</button>
            </span>
          ))}
        </div>
      </form>

      <div className="grid">
        {bookings.map((b) => (
          <article className="card" key={b.id}>
            <div className="top">
              <span className="tag">{b.status}</span>
              <span className="muted-sm">{b.check_in}{b.check_out ? ` → ${b.check_out}` : ''}</span>
            </div>
            <h3 className="card-title">{b.name} · {b.service}</h3>
            <p className="lead">{b.address || 'No address'} · {b.travel_info || 'No travel band'}</p>
            <p className="lead">{b.notes}</p>
            <div className="inline-add">
              <button className="btn" type="button" onClick={() => updateStatus(b.id, 'confirmed')}>Confirm</button>
              <button className="btn btn-secondary" type="button" onClick={() => updateStatus(b.id, 'rejected')}>Reject</button>
              <button className="btn btn-secondary" type="button" onClick={() => deleteBooking(b.id)}>Delete</button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
