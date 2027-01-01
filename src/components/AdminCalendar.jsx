import { useMemo, useState } from 'react';

const DAYS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];

function toIsoDate(d) {
  return d.toISOString().slice(0, 10);
}

export default function AdminCalendar({ bookings = [], blockedDates = [] }) {
  const [cursor, setCursor] = useState(() => new Date());

  const { year, month, cells, blockedSet, bookingsByDay } = useMemo(() => {
    const y = cursor.getFullYear();
    const m = cursor.getMonth();
    const first = new Date(y, m, 1);
    const startOffset = (first.getDay() + 6) % 7;
    const daysInMonth = new Date(y, m + 1, 0).getDate();

    const bSet = new Set(
      blockedDates.map((item) => (typeof item === 'string' ? item : item.date))
    );

    const map = new Map();
    for (const b of bookings) {
      if (!b.start_date) continue;
      const start = new Date(`${b.start_date}T00:00:00`);
      const end = new Date(`${(b.end_date || b.start_date)}T00:00:00`);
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
    return { year: y, month: m, cells: list, blockedSet: bSet, bookingsByDay: map };
  }, [cursor, bookings, blockedDates]);

  const monthLabel = new Date(year, month, 1).toLocaleDateString('es-ES', {
    month: 'long',
    year: 'numeric',
  });

  return (
    <section className="space-y-3 rounded-xl border border-slate-200 bg-white p-4">
      <div className="flex items-center justify-between">
        <h3 className="text-base font-semibold capitalize text-slate-900">{monthLabel}</h3>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setCursor(new Date(year, month - 1, 1))}
            className="rounded border px-2.5 py-1 text-sm hover:bg-slate-50"
          >
            ←
          </button>
          <button
            type="button"
            onClick={() => setCursor(new Date())}
            className="rounded border px-2.5 py-1 text-sm hover:bg-slate-50"
          >
            Hoy
          </button>
          <button
            type="button"
            onClick={() => setCursor(new Date(year, month + 1, 1))}
            className="rounded border px-2.5 py-1 text-sm hover:bg-slate-50"
          >
            →
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center text-xs font-medium text-slate-500">
        {DAYS.map((d) => (
          <div key={d} className="py-1">{d}</div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1 text-xs">
        {cells.map((cell, idx) => {
          if (!cell) return <div key={`empty-${idx}`} className="h-20 rounded bg-slate-50/60" />;
          const hasConfirmed = cell.items.some((b) => b.status === 'confirmed');
          const hasPending = cell.items.some((b) => b.status === 'pending');
          return (
            <div
              key={cell.iso}
              className={`flex h-20 flex-col justify-between rounded border p-1.5 ${
                cell.blocked
                  ? 'border-rose-300 bg-rose-50'
                  : hasConfirmed
                    ? 'border-emerald-300 bg-emerald-50/70'
                    : hasPending
                      ? 'border-amber-300 bg-amber-50/70'
                      : 'border-slate-200 bg-white'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-semibold text-slate-800">{cell.day}</span>
                {cell.blocked && (
                  <span className="rounded bg-rose-600 px-1 text-[10px] text-white">Bloq</span>
                )}
              </div>
              <div className="space-y-0.5 overflow-hidden">
                {cell.items.slice(0, 2).map((b) => (
                  <div
                    key={b.id}
                    className="truncate rounded bg-slate-900/80 px-1 py-0.5 text-[10px] text-white"
                    title={`${b.client_name || b.name || 'Reserva'} (${b.status})`}
                  >
                    {b.client_name || b.name || 'Reserva'}
                  </div>
                ))}
                {cell.items.length > 2 && (
                  <div className="text-[10px] text-slate-600">+{cell.items.length - 2} más</div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
