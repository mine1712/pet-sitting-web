import { useState } from 'react';
import { DURATIONS, FREQUENCIES, LOCATIONS, ST_PETERS_REF, TRAVEL_BANDS } from '../data/services.js';

const GMAPS_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '';

function distanceKm(a, b) {
  const toRad = (d) => (d * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

function getBandByKm(km) {
  return TRAVEL_BANDS.find((b) => km <= b.maxKm) || TRAVEL_BANDS[TRAVEL_BANDS.length - 1];
}

export default function BookingForm({ services }) {
  const [form, setForm] = useState({
    name: '', email: '', address: '', service: 'visits', frequency: 'daily',
    duration: '45 min', location: 'Pet home (in-home)', checkIn: '', checkInTime: '10:00',
    checkOut: '', checkOutTime: '18:00', payment: 'cash', notes: '',
  });
  const [visitTimes, setVisitTimes] = useState(['12:00', '17:00']);
  const [newTime, setNewTime] = useState('09:00');
  const [geo, setGeo] = useState({ status: 'idle', km: null, band: TRAVEL_BANDS[0], formatted: '' });
  const isStay = form.service !== 'visits' || form.frequency === 'multi-day-stay';
  const needsTravel = form.location !== 'Sitter home (boarding)';
  const effectiveBand = needsTravel ? geo.band : TRAVEL_BANDS[0];

  const addTime = () => {
    if (!newTime || visitTimes.includes(newTime)) return;
    setVisitTimes((prev) => [...prev, newTime].sort());
  };
  const removeTime = (t) => setVisitTimes((prev) => prev.filter((item) => item !== t));

  const estimateAddress = async () => {
    const q = form.address.trim();
    if (!q) return;
    setGeo((g) => ({ ...g, status: 'loading' }));
    try {
      if (GMAPS_KEY) {
        const res = await fetch(`https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(`${q}, Brighton, UK`)}&key=${GMAPS_KEY}`);
        const data = await res.json();
        const hit = data.results?.[0];
        if (!hit) throw new Error('not_found');
        const km = distanceKm(ST_PETERS_REF, hit.geometry.location);
        setGeo({ status: 'ok', km, band: getBandByKm(km), formatted: hit.formatted_address });
        return;
      }
      const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(`${q}, Brighton, UK`)}`);
      const data = await res.json();
      const hit = data?.[0];
      if (!hit) throw new Error('not_found');
      const km = distanceKm(ST_PETERS_REF, { lat: Number(hit.lat), lng: Number(hit.lon) });
      setGeo({ status: 'ok', km, band: getBandByKm(km), formatted: hit.display_name });
    } catch {
      setGeo((g) => ({ ...g, status: 'error' }));
    }
  };

  const mapSrc = GMAPS_KEY
    ? `https://www.google.com/maps/embed/v1/place?key=${GMAPS_KEY}&q=${encodeURIComponent(geo.formatted || form.address || ST_PETERS_REF.label)}`
    : `https://www.google.com/maps?q=${encodeURIComponent(geo.formatted || form.address || ST_PETERS_REF.label)}&output=embed`;

  const submit = (e) => {
    e.preventDefault();
    const scheduleLine = isStay
      ? `Start: ${form.checkIn} at ${form.checkInTime} | End: ${form.checkOut} at ${form.checkOutTime}`
      : `First visit: ${form.checkIn} at ${form.checkInTime} | End: ${form.checkOut || 'N/A'} | Daily slots: ${visitTimes.join(', ') || 'Flexible'}`;
    const travelLine = needsTravel
      ? `${effectiveBand.label} (${effectiveBand.feeRange})${geo.km != null ? ` · ~${geo.km.toFixed(1)} km from St Peter's` : ''}`
      : 'Not applicable (sitter home boarding)';
    const lines = [
      `Name: ${form.name}`, `Email: ${form.email}`, `Address: ${geo.formatted || form.address}`,
      `Travel estimate: ${travelLine}`, `Service: ${form.service}`, `Frequency: ${form.frequency}`,
      `Duration: ${form.duration}`, `Location: ${form.location}`, scheduleLine,
      `Payment: ${form.payment}`, `Notes: ${form.notes}`,
    ];
    window.location.href = `mailto:fantasyfantasy17@gmail.com?subject=Brighton%20Paw%20Care%20Booking&body=${encodeURIComponent(lines.join('\n'))}`;
  };

  return (
    <form id="booking" onSubmit={submit}>
      <h2>Request a booking</h2>
      <div className="row2">
        <label>Your name<input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
        <label>Email<input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label>
      </div>
      <label>Street or postcode in Brighton &amp; Hove
        <div className="inline-add">
          <input required placeholder="e.g. BN2 1AA or Hove seafront" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
          <button type="button" className="btn btn-secondary" onClick={estimateAddress} disabled={geo.status === 'loading'}>
            {geo.status === 'loading' ? 'Checking...' : 'Estimate fee'}
          </button>
        </div>
      </label>
      <div className="map-box">
        <iframe title="Brighton reference map" src={mapSrc} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
        <div className="map-meta">
          <span>
            {geo.status === 'ok' && needsTravel ? `~${geo.km.toFixed(1)} km from St Peter's · ${effectiveBand.label}` :
             geo.status === 'error' ? 'Could not locate address; travel band will be confirmed manually.' :
             !needsTravel ? 'No travel fee for stays at sitter home.' :
             "Reference area: St Peter's Church (exact home address not shared)."}
          </span>
          <span className="tag">Travel: {effectiveBand.feeRange}</span>
        </div>
      </div>
      <div className="row2">
        <label>Service<select value={form.service} onChange={(e) => setForm({ ...form, service: e.target.value })}>{services.map((s) => <option key={s.id} value={s.id}>{s.title} ({s.price})</option>)}</select></label>
        <label>Frequency<select value={form.frequency} onChange={(e) => setForm({ ...form, frequency: e.target.value })}>{FREQUENCIES.map((f) => <option key={f.id} value={f.id}>{f.label}</option>)}</select></label>
      </div>
      <div className="row2">
        <label>Duration<select value={form.duration} onChange={(e) => setForm({ ...form, duration: e.target.value })}>{DURATIONS.map((d) => <option key={d} value={d}>{d}</option>)}</select></label>
        <label>Location<select value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })}>{LOCATIONS.map((l) => <option key={l} value={l}>{l}</option>)}</select></label>
      </div>
      <div className="row2">
        <label>{isStay ? 'Check-in date' : 'First visit date'}<div className="inline-add"><input required type="date" value={form.checkIn} onChange={(e) => setForm({ ...form, checkIn: e.target.value })} /><input required type="time" value={form.checkInTime} onChange={(e) => setForm({ ...form, checkInTime: e.target.value })} /></div></label>
        <label>{isStay ? 'Check-out / pick-up date' : 'End date (optional)'}<div className="inline-add"><input required={isStay} type="date" min={form.checkIn || undefined} value={form.checkOut} onChange={(e) => setForm({ ...form, checkOut: e.target.value })} />{isStay && <input required type="time" value={form.checkOutTime} onChange={(e) => setForm({ ...form, checkOutTime: e.target.value })} />}</div></label>
      </div>
      {!isStay && (
        <label>Visit times (add multiple, e.g. 12:00 and 17:00)
          <div className="inline-add"><input type="time" value={newTime} onChange={(e) => setNewTime(e.target.value)} /><button type="button" className="btn btn-secondary" onClick={addTime}>Add time</button></div>
          <div className="slot-list">{visitTimes.map((t) => <span className="slot-chip" key={t}>{t}<button type="button" aria-label={`Remove ${t}`} onClick={() => removeTime(t)}>×</button></span>)}</div>
        </label>
      )}
      <label>Payment<select value={form.payment} onChange={(e) => setForm({ ...form, payment: e.target.value })}><option value="cash">Cash</option><option value="transfer">Transfer</option></select></label>
      <label>Pet details, arrival/handover notes &amp; routine<textarea required rows={4} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></label>
      <button className="btn" type="submit">Send request</button>
    </form>
  );
}