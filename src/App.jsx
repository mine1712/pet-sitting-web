import { useState } from 'react';

const SERVICES = [
  { id: 'walk', title: 'Solo Walks', price: '£18', desc: '30–60 min routes with notes.' },
  { id: 'dropIn', title: 'Drop-In Visits', price: '£16', desc: 'Feeding, litter, meds & play.' },
  { id: 'overnight', title: 'Overnight Stays', price: '£55', desc: 'Multi-day in-home care on their routine.' },
];

export default function App() {
  const [form, setForm] = useState({
    name: '',
    email: '',
    service: 'overnight',
    checkIn: '',
    checkOut: '',
    payment: 'cash',
    notes: '',
  });

  const submit = (e) => {
    e.preventDefault();
    const body = encodeURIComponent(
      [
        `Name: ${form.name}`,
        `Email: ${form.email}`,
        `Service: ${form.service}`,
        `Check-in: ${form.checkIn}`,
        `Check-out: ${form.checkOut}`,
        `Payment: ${form.payment}`,
        `Notes: ${form.notes}`,
      ].join('\n')
    );
    window.location.href = `mailto:fantasyfantasy17@gmail.com?subject=Brighton%20Paw%20Care%20Booking&body=${body}`;
  };

  return (
    <div style={{ fontFamily: 'system-ui, sans-serif', maxWidth: 920, margin: '0 auto', padding: '24px 20px', color: '#1b2220' }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32 }}>
        <strong>Brighton Paw Care</strong>
        <a href="#booking">Request dates</a>
      </header>
      <main>
        <h1>Calm, reliable pet care in Brighton.</h1>
        <p style={{ color: '#55605c' }}>
          Multi-day stays and visits are confirmed by date range. Payment is settled in person (cash or instant transfer / Bizum-style).
        </p>
        <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16, margin: '24px 0' }}>
          {SERVICES.map((s) => (
            <article key={s.id} style={{ border: '1px solid #d9dfdc', borderRadius: 12, padding: 18 }}>
              <h3>{s.title} · {s.price}</h3>
              <p style={{ color: '#55605c' }}>{s.desc}</p>
            </article>
          ))}
        </section>
        <form id="booking" onSubmit={submit} style={{ display: 'grid', gap: 10, border: '1px solid #d9dfdc', borderRadius: 12, padding: 18 }}>
          <h2>Booking Request</h2>
          <input required placeholder="Your name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <input required type="email" placeholder="Your email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <select value={form.service} onChange={(e) => setForm({ ...form, service: e.target.value })}>
            {SERVICES.map((s) => <option key={s.id} value={s.id}>{s.title}</option>)}
          </select>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <label style={{ display: 'grid', gap: 4 }}>
              Check-in
              <input required type="date" value={form.checkIn} onChange={(e) => setForm({ ...form, checkIn: e.target.value })} />
            </label>
            <label style={{ display: 'grid', gap: 4 }}>
              Check-out
              <input required type="date" min={form.checkIn || undefined} value={form.checkOut} onChange={(e) => setForm({ ...form, checkOut: e.target.value })} />
            </label>
          </div>
          <select value={form.payment} onChange={(e) => setForm({ ...form, payment: e.target.value })}>
            <option value="cash">In-person cash</option>
            <option value="instant-transfer">Instant transfer / Bizum-style</option>
          </select>
          <textarea rows={4} required placeholder="Pet details, routines & notes" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
          <button type="submit" style={{ width: 'fit-content', padding: '10px 16px', cursor: 'pointer' }}>Send request</button>
        </form>
      </main>
    </div>
  );
}