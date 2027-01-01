import { useMemo, useState } from 'react';
import './AdminCalendar.css';

const STATUS_LABELS = {
  pending: 'Pending',
  confirmed: 'Confirmed',
  cancelled: 'Cancelled',
};

function formatGbDate(iso) {
  if (!iso) return '—';
  const [y, m, d] = String(iso).slice(0, 10).split('-');
  if (!y || !m || !d) return iso;
  return `${d}/${m}/${y}`;
}

export default function AdminBookingsTable({ bookings = [], onStatusChange, onDelete, busyId = null }) {
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return bookings.filter((b) => {
      if (statusFilter !== 'all' && b.status !== statusFilter) return false;
      if (!q) return true;
      return [b.client_name, b.name, b.email, b.phone, b.pet_name, b.service].filter(Boolean).join(' ').toLowerCase().includes(q);
    });
  }, [bookings, statusFilter, search]);

  return (
    <section className="admin-cal">
      <div className="admin-cal-head">
        <h3 className="admin-cal-title">Bookings ({filtered.length})</h3>
        <div className="admin-cal-nav">
          <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search client, pet..." />
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="all">All statuses</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
      </div>
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid #e2e8f0', textAlign: 'left', color: '#64748b' }}>
              <th style={{ padding: '8px' }}>Client</th>
              <th style={{ padding: '8px' }}>Dates</th>
              <th style={{ padding: '8px' }}>Service</th>
              <th style={{ padding: '8px' }}>Status</th>
              <th style={{ padding: '8px', textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((b) => {
              const disabled = busyId === b.id;
              return (
                <tr key={b.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                  <td style={{ padding: '8px' }}>
                    <strong>{b.client_name || b.name || 'Unnamed'}</strong>
                    <div style={{ fontSize: '12px', color: '#64748b' }}>{[b.email, b.phone, b.pet_name].filter(Boolean).join(' · ')}</div>
                  </td>
                  <td style={{ padding: '8px', whiteSpace: 'nowrap' }}>
                    {formatGbDate(b.start_date)}
                    {b.end_date && b.end_date !== b.start_date ? ` → ${formatGbDate(b.end_date)}` : ''}
                  </td>
                  <td style={{ padding: '8px' }}>{b.service || '—'}</td>
                  <td style={{ padding: '8px' }}>{STATUS_LABELS[b.status] || b.status || 'Pending'}</td>
                  <td style={{ padding: '8px', textAlign: 'right', whiteSpace: 'nowrap' }}>
                    {b.status !== 'confirmed' && <button type="button" disabled={disabled} onClick={() => onStatusChange?.(b.id, 'confirmed')}>Confirm</button>}{' '}
                    {b.status !== 'cancelled' && <button type="button" disabled={disabled} onClick={() => onStatusChange?.(b.id, 'cancelled')}>Cancel</button>}{' '}
                    <button type="button" disabled={disabled} onClick={() => onDelete?.(b.id)}>Delete</button>
                  </td>
                </tr>
              );
            })}
            {filtered.length === 0 && <tr><td colSpan={5} style={{ padding: '18px', textAlign: 'center', color: '#64748b' }}>No bookings match the filter.</td></tr>}
          </tbody>
        </table>
      </div>
    </section>
  );
}
