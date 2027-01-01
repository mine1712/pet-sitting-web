import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import {
  fetchBookings,
  updateBookingStatus,
  deleteBooking,
} from '../lib/adminBookings';
import AdminCalendar from './AdminCalendar';
import AdminBookingsTable from './AdminBookingsTable';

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
      setError(err.message || 'Error cargando datos del panel');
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
      const { error: err } = await supabase
        .from('blocked_dates')
        .insert({ date: blockDate });
      if (err) throw err;
      setBlockDate('');
      await loadData();
    } catch (err) {
      setError(err.message || 'No se pudo bloquear la fecha');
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
      setError(err.message || 'No se pudo actualizar la reserva');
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
      setError(err.message || 'No se pudo borrar la reserva');
    } finally {
      setBusyId(null);
    }
  }

  if (loading) {
    return <div className="p-6 text-sm text-slate-600">Cargando panel...</div>;
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-bold text-slate-900">Panel de Administración</h2>
        <form onSubmit={handleBlockDate} className="flex gap-2">
          <input
            type="date"
            value={blockDate}
            onChange={(e) => setBlockDate(e.target.value)}
            className="rounded border border-slate-300 px-2.5 py-1.5 text-sm"
          />
          <button
            type="submit"
            disabled={busyId === 'block'}
            className="rounded bg-slate-900 px-3 py-1.5 text-sm text-white hover:bg-slate-800 disabled:opacity-50"
          >
            Bloquear fecha
          </button>
        </form>
      </div>

      {error && (
        <div className="rounded border border-rose-300 bg-rose-50 px-3 py-2 text-sm text-rose-700">
          {error}
        </div>
      )}

      <AdminCalendar bookings={bookings} blockedDates={blockedDates} />

      <AdminBookingsTable
        bookings={bookings}
        onStatusChange={handleStatusChange}
        onDelete={handleDelete}
        busyId={busyId}
      />
    </div>
  );
}
