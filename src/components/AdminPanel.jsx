import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { fetchBookings, updateBookingStatus, deleteBooking } from '../lib/adminBookings';
import AdminCalendar from './AdminCalendar';
import AdminBookingsTable from './AdminBookingsTable';
import './AdminCalendar.css';

export default function AdminPanel() {
  const [bookings, setBookings] = useState([]);
  const [blockedDates, setBlockedDates] = useState([]);
  const [blockDate, setBlockDate] = useState('');
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState('');

  async function loadData() {
    setLoading(true);
    setError('');
    try {
      const [bookingsData, blockedRes] = await Promise.all([
        fetchBookings(),
        supabase.from('blocked_dates').select('*').order('date', { ascending: true }),
      ]);
      if (blockedRes.error) throw blockedRes.error;
      setBookings(bookingsData);
      setBlockedDates(blockedRes.data ?? []);
    } catch (err) {
      setError(err.message || 'Failed to load admin data');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  async function handleBlockDate(e) {
    e.preventDefault();
    if (!blockDate) return;
    setBusyId('block');
    setError('');
    try {
      const { error: err } = await supabase.from('blocked_dates').insert({ date: blockDate });
      if (err) throw err;
      setBlockDate('');
      await loadData();
    } catch (err) {
      setError(err.message || 'Could not block date');
    } finally {
      setBusyId(null);
    }
  }

  async function handleStatusChange(id, status) {
    setBusyId(id);
    setError('');
    try {
      const updated = await updateBookingStatus(id, status);
      setBookings((prev) => prev.map((b) => (b.id === id ? updated : b)));
    } catch (err) {
      setError(err.message || 'Could not update booking');
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(id) {
    setBusyId(id);
    setError('');
    try {
      await deleteBooking(id);
      setBookings((prev) => prev.filter((b) => b.id !== id));
    } catch (err) {
      setError(err.message || 'Could not delete booking');
    } finally {
      setBusyId(null);
    }
  }

  if (loading) return <div style={{ padding: '24px', color: '#64748b' }}>Loading admin panel...</div>;

  return (
    <div style={{ maxWidth: '1152px', margin: '0 auto', padding: '16px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
        <h2 style={{ margin: 0, fontSize: '20px', color: '#0f172a' }}>Admin Panel</h2>
        <form onSubmit={handleBlockDate} style={{ display: 'flex', gap: '8px' }}>
          <input type="date" value={blockDate} onChange={(e) => setBlockDate(e.target.value)} />
          <button type="submit" disabled={busyId === 'block'}>Block date</button>
        </form>
      </div>
      {error && <div style={{ border: '1px solid #fda4af', background: '#fff1f2', color: '#be123c', padding: '8px 12px', borderRadius: '8px' }}>{error}</div>}
      <AdminCalendar bookings={bookings} blockedDates={blockedDates} />
      <AdminBookingsTable bookings={bookings} onStatusChange={handleStatusChange} onDelete={handleDelete} busyId={busyId} />
    </div>
  );
}
