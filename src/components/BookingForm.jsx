import { useState } from 'react';
import { DURATIONS, FREQUENCIES, LOCATIONS } from '../data/services.js';

export default function BookingForm({ services }) {
  const [form, setForm] = useState({
    name: '', email: '', service: 'visits', frequency: 'one-off',
    duration: '45 min', location: 'Pet home (in-home)', checkIn: '', checkOut: '', payment: 'cash', notes: '',
  });
  const isStay = form.service !== 'visits' || form.frequency === 'multi-day-stay';
  const submit = (e) => {
    e.preventDefault();
    const lines = [
      `Name: ${form.name}`, `Email: ${form.email}`, `Service: ${form.service}`, `Frequency: ${form.frequency}`,
      `Duration: ${form.duration}`, `Location: ${form.location}`, `Check-in: ${form.checkIn}`,
      `Check-out: ${form.checkOut || 'N/A'}`, `Payment: ${form.payment}`, `Notes: ${form.notes}`,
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
      <div className="row2">
        <label>Service<select value={form.service} onChange={(e) => setForm({ ...form, service: e.target.value })}>{services.map((s) => <option key={s.id} value={s.id}>{s.title} ({s.price})</option>)}</select></label>
        <label>Frequency<select value={form.frequency} onChange={(e) => setForm({ ...form, frequency: e.target.value })}>{FREQUENCIES.map((f) => <option key={f.id} value={f.id}>{f.label}</option>)}</select></label>
      </div>
      <div className="row2">
        <label>Duration<select value={form.duration} onChange={(e) => setForm({ ...form, duration: e.target.value })}>{DURATIONS.map((d) => <option key={d} value={d}>{d}</option>)}</select></label>
        <label>Location<select value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })}>{LOCATIONS.map((l) => <option key={l} value={l}>{l}</option>)}</select></label>
      </div>
      <div className="row2">
        <label>{isStay ? 'Check-in / Start date' : 'First visit date'}<input required type="date" value={form.checkIn} onChange={(e) => setForm({ ...form, checkIn: e.target.value })} /></label>
        <label>{isStay ? 'Check-out / End date' : 'End date (optional)'}<input required={isStay} type="date" min={form.checkIn || undefined} value={form.checkOut} onChange={(e) => setForm({ ...form, checkOut: e.target.value })} /></label>
      </div>
      <label>Payment<select value={form.payment} onChange={(e) => setForm({ ...form, payment: e.target.value })}><option value="cash">Cash in person</option><option value="instant-transfer">Instant transfer / Bizum-style</option></select></label>
      <label>Pet details, schedule & notes<textarea required rows={4} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></label>
      <button className="btn" type="submit">Send request</button>
    </form>
  );
}
