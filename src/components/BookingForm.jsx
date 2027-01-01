import { useEffect, useMemo, useState } from 'react';
import { DURATIONS, FREQUENCIES, LOCATIONS, ST_PETERS_REF, TRAVEL_BANDS } from '../data/services.js';
import { supabase } from '../lib/supabase.js';

const GMAPS_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '';
const distanceKm = (a, b) => {
  const R = 6371, r = (d) => (d * Math.PI) / 180;
  const h = Math.sin(r(b.lat - a.lat) / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(r(b.lng - a.lng) / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
};
const getBandByKm = (km) => TRAVEL_BANDS.find((b) => km <= b.maxKm) || TRAVEL_BANDS[TRAVEL_BANDS.length - 1];
const expandRange = (start, end) => {
  if (!start) return [];
  const out = [], cur = new Date(`${start}T00:00:00`), last = new Date(`${end || start}T00:00:00`);
  while (cur <= last && out.length < 90) { out.push(cur.toISOString().slice(0, 10)); cur.setDate(cur.getDate() + 1); }
  return out;
};
export default function BookingForm({ services }) {
  const [form, setForm] = useState({ name: '', email: '', address: '', service: 'visits', frequency: 'daily', duration: '45 min', location: 'Pet home (in-home)', checkIn: '', checkInTime: '10:00', checkOut: '', checkOutTime: '18:00', payment: 'cash', notes: '' });
  const [visitTimes, setVisitTimes] = useState(['12:00', '17:00']);
  const [newTime, setNewTime] = useState('09:00');
  const [geo, setGeo] = useState({ status: 'idle', km: null, band: TRAVEL_BANDS[0], formatted: '' });
  const [busyDates, setBusyDates] = useState([]);
  const [submitState, setSubmitState] = useState({ status: 'idle', message: '' });
  const isStay = form.service !== 'visits' || form.frequency === 'multi-day-stay';
  const needsTravel = form.location !== 'Sitter home (boarding)';
  const effectiveBand = needsTravel ? geo.band : TRAVEL_BANDS[0];
  const loadAvailability = async () => {
    const [bRes, dRes] = await Promise.all([supabase.from('bookings').select('check_in, check_out').eq('status', 'confirmed'), supabase.from('blocked_dates').select('date, reason')]);
    const map = new Map();
    (dRes.data || []).forEach((d) => map.set(d.date, d.reason || 'Blocked'));
    (bRes.data || []).forEach((b) => expandRange(b.check_in, b.check_out).forEach((day) => { if (!map.has(day)) map.set(day, 'Confirmed booking'); }));
    setBusyDates(Array.from(map.entries()).map(([date, reason]) => ({ date, reason })).sort((a, b) => a.date.localeCompare(b.date)));
  };
  useEffect(() => {
    loadAvailability();
    const ch = supabase.channel('availability-live').on('postgres_changes', { event: '*', schema: 'public', table: 'bookings' }, loadAvailability).on('postgres_changes', { event: '*', schema: 'public', table: 'blocked_dates' }, loadAvailability).subscribe();
    return () => { supabase.removeChannel(ch); };
  }, []);
  const overlapDates = useMemo(() => { const set = new Set(busyDates.map((d) => d.date)); return expandRange(form.checkIn, form.checkOut).filter((d) => set.has(d)); }, [busyDates, form.checkIn, form.checkOut]);
  const estimateAddress = async () => {
    const q = form.address.trim(); if (!q) return; setGeo((g) => ({ ...g, status: 'loading' }));
    try {
      const url = GMAPS_KEY ? `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(`${q}, Brighton, UK`)}&key=${GMAPS_KEY}` : `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(`${q}, Brighton, UK`)}`;
      const data = await (await fetch(url)).json();
      const hit = GMAPS_KEY ? data.results?.[0] : data?.[0]; if (!hit) throw new Error();
      const coords = GMAPS_KEY ? hit.geometry.location : { lat: Number(hit.lat), lng: Number(hit.lon) };
      const km = distanceKm(ST_PETERS_REF, coords);
      setGeo({ status: 'ok', km, band: getBandByKm(km), formatted: hit.formatted_address || hit.display_name });
    } catch { setGeo((g) => ({ ...g, status: 'error' })); }
  };
  const mapSrc = GMAPS_KEY ? `https://www.google.com/maps/embed/v1/place?key=${GMAPS_KEY}&q=${encodeURIComponent(geo.formatted || form.address || ST_PETERS_REF.label)}` : `https://www.google.com/maps?q=${encodeURIComponent(geo.formatted || form.address || ST_PETERS_REF.label)}&output=embed`;
  const submit = async (e) => {
    e.preventDefault(); setSubmitState({ status: 'saving', message: '' });
    const travelLine = needsTravel ? `${effectiveBand.label} (${effectiveBand.feeRange})${geo.km != null ? ` · ~${geo.km.toFixed(1)} km from St Peter's` : ''}` : 'Not applicable (sitter home boarding)';
    const { error } = await supabase.from('bookings').insert({ name: form.name.trim(), email: form.email.trim(), address: geo.formatted || form.address.trim(), travel_info: travelLine, service: form.service, frequency: form.frequency, duration: form.duration, location: form.location, check_in: form.checkIn, check_in_time: form.checkInTime, check_out: form.checkOut || null, check_out_time: isStay ? form.checkOutTime : null, visit_times: isStay ? null : visitTimes, payment: form.payment, notes: form.notes.trim(), status: 'pending' });
    if (!error) { setSubmitState({ status: 'ok', message: 'Request saved in Supabase. Status: pending confirmation.' }); setForm((p) => ({ ...p, name: '', email: '', address: '', notes: '' })); return; }
    window.location.href = `mailto:fantasyfantasy17@gmail.com?subject=Brighton%20Paw%20Care%20Booking&body=${encodeURIComponent([`Name: ${form.name}`, `Service: ${form.service}`, `Check-in: ${form.checkIn}`, `Travel: ${travelLine}`, `Notes: ${form.notes}`].join('\n'))}`;
  };
  const addTime = () => { if (newTime && !visitTimes.includes(newTime)) setVisitTimes((p) => [...p, newTime].sort()); };
  const removeTime = (t) => setVisitTimes((p) => p.filter((x) => x !== t));
  return (
    <form id="booking" onSubmit={submit}>
      <h2>Request a booking</h2>
      <div className="availability-box"><strong>Unavailable / booked dates</strong>{busyDates.length === 0 ? <span className="muted-sm">No dates blocked right now.</span> : <div className="slot-list">{busyDates.slice(0, 18).map((d) => <span className="slot-chip" key={d.date}>{d.date} · {d.reason}</span>)}</div>}</div>
      <div className="row2"><label>Your name<input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label><label>Email<input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label></div>
      <label>Street or postcode in Brighton &amp; Hove<div className="inline-add"><input required placeholder="e.g. BN2 1AA or Hove seafront" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} /><button type="button" className="btn btn-secondary" onClick={estimateAddress} disabled={geo.status === 'loading'}>{geo.status === 'loading' ? 'Checking...' : 'Estimate fee'}</button></div></label>
      <div className="map-box"><iframe title="Brighton reference map" src={mapSrc} loading="lazy" referrerPolicy="no-referrer-when-downgrade" /><div className="map-meta"><span>{geo.status === 'ok' && needsTravel ? `~${geo.km.toFixed(1)} km from St Peter's · ${effectiveBand.label}` : geo.status === 'error' ? 'Could not locate address; travel band will be confirmed manually.' : !needsTravel ? 'No travel fee for stays at sitter home.' : "Reference area: St Peter's Church (exact home address not shared)."}</span><span className="tag">Travel: {effectiveBand.feeRange}</span></div></div>
      <div className="row2"><label>Service<select value={form.service} onChange={(e) => setForm({ ...form, service: e.target.value })}>{services.map((s) => <option key={s.id} value={s.id}>{s.title} ({s.price})</option>)}</select></label><label>Frequency<select value={form.frequency} onChange={(e) => setForm({ ...form, frequency: e.target.value })}>{FREQUENCIES.map((f) => <option key={f.id} value={f.id}>{f.label}</option>)}</select></label></div>
      <div className="row2"><label>Duration<select value={form.duration} onChange={(e) => setForm({ ...form, duration: e.target.value })}>{DURATIONS.map((d) => <option key={d} value={d}>{d}</option>)}</select></label><label>Location<select value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })}>{LOCATIONS.map((l) => <option key={l} value={l}>{l}</option>)}</select></label></div>
      <div className="row2"><label>{isStay ? 'Check-in date' : 'First visit date'}<div className="inline-add"><input required type="date" value={form.checkIn} onChange={(e) => setForm({ ...form, checkIn: e.target.value })} /><input required type="time" value={form.checkInTime} onChange={(e) => setForm({ ...form, checkInTime: e.target.value })} /></div></label><label>{isStay ? 'Check-out / pick-up date' : 'End date (optional)'}<div className="inline-add"><input required={isStay} type="date" min={form.checkIn || undefined} value={form.checkOut} onChange={(e) => setForm({ ...form, checkOut: e.target.value })} />{isStay && <input required type="time" value={form.checkOutTime} onChange={(e) => setForm({ ...form, checkOutTime: e.target.value })} />}</div></label></div>
      {overlapDates.length > 0 && <p className="lead">Overlap warning: {overlapDates.join(', ')} already marked busy; sitter will confirm availability.</p>}
      {!isStay && <label>Visit times (add multiple, e.g. 12:00 and 17:00)<div className="inline-add"><input type="time" value={newTime} onChange={(e) => setNewTime(e.target.value)} /><button type="button" className="btn btn-secondary" onClick={addTime}>Add time</button></div><div className="slot-list">{visitTimes.map((t) => <span className="slot-chip" key={t}>{t}<button type="button" aria-label={`Remove ${t}`} onClick={() => removeTime(t)}>×</button></span>)}</div></label>}
      <label>Payment<select value={form.payment} onChange={(e) => setForm({ ...form, payment: e.target.value })}><option value="cash">Cash</option><option value="transfer">Transfer</option></select></label>
      <label>Pet details, arrival/handover notes &amp; routine<textarea required rows={4} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></label>
      {submitState.message && <p className="lead">{submitState.message}</p>}
      <button className="btn" type="submit" disabled={submitState.status === 'saving'}>{submitState.status === 'saving' ? 'Sending...' : 'Send request'}</button>
    </form>
  );
}
