import { useMemo, useState } from 'react';
import './AdminCalendar.css';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

function toIsoDate(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export default function AdminCalendar({ bookings = [], blockedDates = [] }) {
  const [cursor, setCursor] = useState(() => new Date());

  const { year, month, cells } = useMemo(() => {
    const y = cursor.getFullYear();
    const m = cursor.getMonth();
    const first = new Date(y, m, 1);
    const startOffset = (first.getDay() + 6) % 7;
    const daysInMonth = new Date(y, m + 1, 0).getDate();
    const bSet = new Set(blockedDates.map((item) => (typeof item === 'string' ? item : item.date)));
    const map = new Map();
    for (const b of bookings) {
      if (!b.start_date) continue;
      const start = new Date(`${b.start_date}T00:00:00`);
      const end = new Date(`${b.end_date || b.start_date}T00:00:00`);
      for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
        const key = toIsoDate(d);
        const list = map.get(key) || [];
        list.push(b);
        map.set(key, list);
      }
    }
    const list = [];
    for (let i = 0; i < startOffset; i++) list.push(null);
    for (let day = 1; day <= daysInMonth; day++) {
      const iso = `${y}-${String(m + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      list.push({ day, iso, blocked: bSet.has(iso), items: map.get(iso) || [] });
    }
    return { year: y, month: m, cells: list };
  }, [cursor, bookings, blockedDates]);

  const monthLabel = new Date(year, month, 1).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });

  return (
    <section className="admin-cal">
      <div className="admin-cal-head">
        <h3 className="admin-cal-title">{monthLabel}</h3>
        <div className="admin-cal-nav">
          <button type="button" onClick={() => setCursor(new Date(year, month - 1, 1))}>←</button>
          <button type="button" onClick={() => setCursor(new Date())}>Today</button>
          <button type="button" onClick={() => setCursor(new Date(year, month + 1, 1))}>→</button>
        </div>
      </div>
      <div className="admin-cal-grid">
        {DAYS.map((d) => <div key={d} className="admin-cal-dow">{d}</div>)}
        {cells.map((cell, idx) => {
          if (!cell) return <div key={`e-${idx}`} className="admin-cal-cell admin-cal-empty" />;
          const hasConfirmed = cell.items.some((b) => b.status === 'confirmed');
          const hasPending = cell.items.some((b) => b.status === 'pending');
          const stateCls = cell.blocked ? 'admin-cal-blocked' : hasConfirmed ? 'admin-cal-confirmed' : hasPending ? 'admin-cal-pending' : '';
          return (
            <div key={cell.iso} className={`admin-cal-cell ${stateCls}`}>
              <div className="admin-cal-day-row">
                <span>{cell.day}</span>
                {cell.blocked && <span className="admin-cal-badge">Blk</span>}
              </div>
              {cell.items.slice(0, 2).map((b) => (
                <div key={b.id} className="admin-cal-pill" title={`${b.client_name || b.name || 'Booking'} (${b.status})`}>
                  {b.client_name || b.name || 'Booking'}
                </div>
              ))}
              {cell.items.length > 2 && <div className="admin-cal-day-row">+{cell.items.length - 2} more</div>}
            </div>
          );
        })}
      </div>
    </section>
  );
}
