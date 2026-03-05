import { useEffect, useMemo, useState } from 'react'
import { api, type Parcel, type User, type Warehouse } from '../api'
import { GlassCard } from '../components/GlassCard'

interface ParcelsPageProps {
  user: User
}

export function ParcelsPage({ user }: ParcelsPageProps) {
  const [parcels, setParcels] = useState<Parcel[]>([])
  const [warehouses, setWarehouses] = useState<Warehouse[]>([])
  const [loading, setLoading] = useState(true)
  const [forwardingId, setForwardingId] = useState<string | null>(null)
  const [forwardTarget, setForwardTarget] = useState<string>('')
  const [forwardNote, setForwardNote] = useState<string>('')
  const [forwardBreaking, setForwardBreaking] = useState(false)

  const isSuperAdmin = user.role === 'super-admin'
  const isAdmin = user.role === 'admin' || isSuperAdmin

  useEffect(() => {
    let active = true
    async function load() {
      try {
        const [pRes, wRes] = await Promise.all([
          api.get<Parcel[]>('/parcels'),
          api.get<Warehouse[]>('/warehouses'),
        ])
        if (!active) return
        setParcels(pRes.data)
        setWarehouses(wRes.data)
      } catch (err) {
        console.error(err)
      } finally {
        if (active) setLoading(false)
      }
    }
    load()
    return () => {
      active = false
    }
  }, [])

  const warehouseById = useMemo(
    () =>
      warehouses.reduce<Record<string, string>>((acc, w) => {
        acc[w.id] = w.name
        return acc
      }, {}),
    [warehouses],
  )

  async function handleForward(trackingId: string) {
    try {
      const body: {
        toWarehouseId?: string
        note?: string
        breakingPoint?: boolean
      } = {}
      if (forwardTarget) body.toWarehouseId = forwardTarget
      if (forwardNote) body.note = forwardNote
      if (forwardBreaking) body.breakingPoint = true

      const res = await api.post<Parcel>(`/parcels/${trackingId}/forward`, body)
      setParcels((prev) =>
        prev.map((p) => (p.trackingId === trackingId ? res.data : p)),
      )
      setForwardingId(null)
      setForwardTarget('')
      setForwardNote('')
      setForwardBreaking(false)
    } catch (err) {
      console.error(err)
      window.alert('Unable to forward parcel. Check your permissions.')
    }
  }

  const forwardableWarehouses = warehouses.filter((w) =>
    isSuperAdmin ? true : w.id !== user.warehouseId,
  )

  return (
    <div className="space-y-4">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-3">
        <div>
          <h1 className="text-xl md:text-2xl font-semibold text-slate-900">
            Parcels & movement
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Track RFID-tagged parcels across warehouses and forward them to the next hub.
          </p>
        </div>
      </div>

      <GlassCard className="px-4 py-3">
        {loading ? (
          <p className="text-xs text-slate-400">Loading parcels…</p>
        ) : parcels.length === 0 ? (
          <p className="text-xs text-slate-400">
            No parcels in scope for your warehouse.
          </p>
        ) : (
          <div className="overflow-auto rounded-2xl border border-white/40 bg-white/40">
            <table className="min-w-full text-xs">
              <thead className="bg-sky-50/80 text-slate-500">
                <tr>
                  <th className="px-3 py-2 text-left font-medium">Tracking ID</th>
                  <th className="px-3 py-2 text-left font-medium">Item</th>
                  <th className="px-3 py-2 text-left font-medium">Category</th>
                  <th className="px-3 py-2 text-left font-medium">Origin</th>
                  <th className="px-3 py-2 text-left font-medium">Current</th>
                  <th className="px-3 py-2 text-left font-medium">Destination</th>
                  <th className="px-3 py-2 text-left font-medium">Status</th>
                  <th className="px-3 py-2 text-left font-medium">Last checkpoint</th>
                  {isAdmin && (
                    <th className="px-3 py-2 text-right font-medium">Actions</th>
                  )}
                </tr>
              </thead>
              <tbody>
                {parcels.map((p) => {
                  const lastCheckpoint =
                    p.checkpoints.length > 0
                      ? p.checkpoints[p.checkpoints.length - 1]
                      : null
                  const statusColor =
                    p.status === 'Arrived at destination'
                      ? 'bg-emerald-100 text-emerald-700 border-emerald-200'
                      : p.status === 'In transit'
                      ? 'bg-sky-100 text-sky-700 border-sky-200'
                      : 'bg-slate-100 text-slate-700 border-slate-200'

                  const canForward =
                    isSuperAdmin ||
                    (user.role === 'admin' && user.warehouseId === p.currentWarehouseId)

                  return (
                    <tr key={p.id} className="border-t border-white/40 align-top">
                      <td className="px-3 py-2 font-mono text-[11px] text-slate-700">
                        {p.trackingId}
                      </td>
                      <td className="px-3 py-2 text-slate-800">{p.itemName}</td>
                      <td className="px-3 py-2 text-slate-600">{p.itemCategory}</td>
                      <td className="px-3 py-2 text-slate-600">
                        {warehouseById[p.originWarehouseId] || p.originWarehouseId}
                      </td>
                      <td className="px-3 py-2 text-slate-600">
                        {warehouseById[p.currentWarehouseId] || p.currentWarehouseId}
                      </td>
                      <td className="px-3 py-2 text-slate-600">
                        {warehouseById[p.destinationWarehouseId] ||
                          p.destinationWarehouseId}
                      </td>
                      <td className="px-3 py-2">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] ${statusColor}`}
                        >
                          {p.status}
                        </span>
                      </td>
                      <td className="px-3 py-2 text-slate-600">
                        {lastCheckpoint ? (
                          <div className="space-y-0.5">
                            <p className="text-[11px]">
                              {warehouseById[lastCheckpoint.warehouseId] ||
                                lastCheckpoint.warehouseId}{' '}
                              – {lastCheckpoint.readerLocation}
                            </p>
                            <p className="text-[11px] text-slate-500">
                              {new Date(lastCheckpoint.timestamp).toLocaleString()}
                            </p>
                            {lastCheckpoint.breakingPoint && (
                              <p className="text-[10px] text-rose-600">
                                Marked as breaking point
                              </p>
                            )}
                          </div>
                        ) : (
                          <span className="text-[11px] text-slate-400">No scans yet</span>
                        )}
                      </td>
                      {isAdmin && (
                        <td className="px-3 py-2 text-right">
                          {canForward ? (
                            <button
                              className="btn-ghost text-[11px] px-2 py-1"
                              onClick={() => {
                                setForwardingId(p.trackingId)
                                setForwardTarget('')
                                setForwardNote('')
                                setForwardBreaking(false)
                              }}
                            >
                              Forward
                            </button>
                          ) : (
                            <span className="text-[11px] text-slate-400">View only</span>
                          )}
                        </td>
                      )}
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </GlassCard>

      {forwardingId && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-900/25 backdrop-blur-sm px-4">
          <GlassCard className="max-w-md w-full px-5 py-4">
            <h2 className="text-sm font-semibold text-slate-900 mb-3">
              Forward parcel {forwardingId}
            </h2>
            <p className="text-[11px] text-slate-500 mb-3">
              Select the next warehouse and optionally mark this hop as a breaking point
              (for delays or exceptions). This will create a new checkpoint.
            </p>
            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-[11px] text-slate-600 mb-1">
                  Next warehouse
                </label>
                <select
                  value={forwardTarget}
                  onChange={(e) => setForwardTarget(e.target.value)}
                  className="w-full rounded-xl border border-white/60 bg-white/70 px-3 py-2 text-xs text-slate-800 outline-none focus:ring-2 focus:ring-sky-300"
                >
                  <option value="">Use parcel destination</option>
                  {forwardableWarehouses.map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] text-slate-600 mb-1">
                  Note (optional)
                </label>
                <input
                  value={forwardNote}
                  onChange={(e) => setForwardNote(e.target.value)}
                  className="w-full rounded-xl border border-white/60 bg-white/70 px-3 py-2 text-xs text-slate-800 outline-none focus:ring-2 focus:ring-sky-300"
                  placeholder="e.g. Handed over to line-haul, delay due to weather…"
                />
              </div>
              <label className="inline-flex items-center gap-2 text-[11px] text-slate-600">
                <input
                  type="checkbox"
                  checked={forwardBreaking}
                  onChange={(e) => setForwardBreaking(e.target.checked)}
                />
                Mark this checkpoint as a breaking point
              </label>
            </div>
            <div className="flex justify-end gap-2 mt-4">
              <button
                type="button"
                className="btn-ghost text-[11px] px-3 py-1.5"
                onClick={() => setForwardingId(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn-primary text-[11px] px-4 py-1.5"
                onClick={() => handleForward(forwardingId)}
              >
                Confirm forward
              </button>
            </div>
          </GlassCard>
        </div>
      )}
    </div>
  )
}

