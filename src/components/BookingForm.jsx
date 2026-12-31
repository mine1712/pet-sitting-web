import { useState } from 'react';
export default function BookingForm({ services }) {
  const [form, setForm] = useState({ name: '', email: '', service: 'overnight', checkIn: '', checkOut: '', payment: 'cash', notes: '' });
  const submit = (e) => {
    e.preventDefault();
    const body = encodeURIComponent(`Name: ${form.name}\nEmail: ${form.email}\nService: ${form.service}\nCheck-in: ${form.checkIn}\nCheck-out: ${form.checkOut}\nPayment: ${form.payment}\nNotes: ${form.notes}`);
    window.location.href = `mailto:fantasyfantasy17@gmail.com?subject=Brighton%20Paw%20Care%20Booking&body=${body}`;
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
        <label>Payment<select value={form.payment} onChange={(e) => setForm({ ...form, payment: e.target.value })}><option value="cash">Cash in person</option><option value="instant-transfer">Instant transfer / Bizum-style</option></select></label>
      </div>
      <div className="row2">
        <label>Check-in<input required type="date" value={form.checkIn} onChange={(e) => setForm({ ...form, checkIn: e.target.value })} /></label>
        <label>Check-out<input required type="date" min={form.checkIn || undefined} value={form.checkOut} onChange={(e) => setForm({ ...form, checkOut: e.target.value })} /></label>
      </div>
      <label>Pet details & routine<textarea required rows={4} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></label>
      <button className="btn" type="submit">Send request</button>
    </form>
  );
}
