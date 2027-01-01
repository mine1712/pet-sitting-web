import { useMemo, useState } from 'react';

const STATUS_LABELS = {
  pending: 'Pendiente',
  confirmed: 'Confirmada',
  cancelled: 'Cancelada',
};

const STATUS_CLASSES = {
  pending: 'bg-amber-100 text-amber-800',
  confirmed: 'bg-emerald-100 text-emerald-800',
  cancelled: 'bg-slate-200 text-slate-700',
};

export default function AdminBookingsTable({
  bookings = [],
  onStatusChange,
  onDelete,
  busyId = null,
}) {
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return bookings.filter((b) => {
      const matchesStatus = statusFilter === 'all' || b.status === statusFilter;
      if (!matchesStatus) return false;
      if (!q) return true;
      const hay = [
        b.client_name,
        b.name,
        b.email,
        b.phone,
        b.pet_name,
        b.service,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [bookings, statusFilter, search]);

  return (
    <section className="space-y-3 rounded-xl border border-slate-200 bg-white p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-base font-semibold text-slate-900">
          Reservas ({filtered.length})
        </h3>
        <div className="flex flex-wrap gap-2">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar cliente, mascota..."
            className="rounded border border-slate-300 px-2.5 py-1.5 text-sm"
          />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded border border-slate-300 px-2.5 py-1.5 text-sm"
          >
            <option value="all">Todos los estados</option>
            <option value="pending">Pendientes</option>
            <option value="confirmed">Confirmadas</option>
            <option value="cancelled">Canceladas</option>
          </select>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
              <th className="py-2 pr-3">Cliente</th>
              <th className="py-2 pr-3">Fechas</th>
              <th className="py-2 pr-3">Servicio</th>
              <th className="py-2 pr-3">Estado</th>
              <th className="py-2 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((b) => {
              const disabled = busyId === b.id;
              return (
                <tr key={b.id} className="align-top">
                  <td className="py-2.5 pr-3">
                    <div className="font-medium text-slate-900">
                      {b.client_name || b.name || 'Sin nombre'}
                    </div>
                    <div className="text-xs text-slate-500">
                      {[b.email, b.phone, b.pet_name].filter(Boolean).join(' · ')}
                    </div>
                  </td>
                  <td className="py-2.5 pr-3 whitespace-nowrap text-slate-700">
                    {b.start_date}
                    {b.end_date && b.end_date !== b.start_date ? ` → ${b.end_date}` : ''}
                  </td>
                  <td className="py-2.5 pr-3 text-slate-700">{b.service || '—'}</td>
                  <td className="py-2.5 pr-3">
                    <span
                      className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium ${
                        STATUS_CLASSES[b.status] || 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {STATUS_LABELS[b.status] || b.status || 'pending'}
                    </span>
                  </td>
                  <td className="py-2.5 text-right whitespace-nowrap">
                    <div className="inline-flex gap-1.5">
                      {b.status !== 'confirmed' && (
                        <button
                          type="button"
                          disabled={disabled}
                          onClick={() => onStatusChange?.(b.id, 'confirmed')}
                          className="rounded bg-emerald-600 px-2 py-1 text-xs text-white hover:bg-emerald-700 disabled:opacity-50"
                        >
                          Confirmar
                        </button>
                      )}
                      {b.status !== 'cancelled' && (
                        <button
                          type="button"
                          disabled={disabled}
                          onClick={() => onStatusChange?.(b.id, 'cancelled')}
                          className="rounded border border-slate-300 px-2 py-1 text-xs text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                        >
                          Cancelar
                        </button>
                      )}
                      <button
                        type="button"
                        disabled={disabled}
                        onClick={() => onDelete?.(b.id)}
                        className="rounded bg-rose-600 px-2 py-1 text-xs text-white hover:bg-rose-700 disabled:opacity-50"
                      >
                        Borrar
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={5} className="py-6 text-center text-slate-500">
                  No hay reservas que coincidan con el filtro.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
