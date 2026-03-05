import { useState } from 'react'
import axios from 'axios'
import { API_BASE_URL, type PublicParcelView } from '../api'
import { GlassCard } from '../components/GlassCard'
import { useBranding } from '../branding'

export function CustomerTrackPage() {
  const { branding } = useBranding()
  const [trackingId, setTrackingId] = useState('')
  const [data, setData] = useState<PublicParcelView | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault()
    if (!trackingId.trim()) return
    setLoading(true)
    setError(null)
    setData(null)
    try {
      const res = await axios.get<PublicParcelView>(
        `${API_BASE_URL}/api/public/parcels/${encodeURIComponent(trackingId.trim())}`,
      )
      setData(res.data)
    } catch (err) {
      console.error(err)
      setError('Tracking ID not found. Please check and try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900">
      <div className="max-w-4xl w-full space-y-6">
        <div className="text-center">
          <p className="text-xs uppercase tracking-[0.22em] text-sky-400 font-semibold">
            {branding.customerTitle}
          </p>
          <h1 className="mt-2 text-3xl md:text-4xl font-semibold text-slate-50">
            Track your shipment
          </h1>
          <p className="mt-2 text-xs text-slate-400 max-w-xl mx-auto">
            {branding.customerSubtitle}
          </p>
        </div>

        <GlassCard className="px-4 py-4">
          <form
            onSubmit={handleSearch}
            className="flex flex-col md:flex-row gap-3 items-stretch"
          >
            <input
              className="flex-1 rounded-xl border border-white/60 bg-white/80 px-3 py-2 text-sm text-slate-800 outline-none focus:ring-2 focus:ring-sky-300"
              placeholder="e.g. TRK-DEL-HYD-001"
              value={trackingId}
              onChange={(e) => setTrackingId(e.target.value.toUpperCase())}
            />
            <button
              type="submit"
              disabled={loading}
              className="btn-primary text-xs px-4 py-2 disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {loading ? 'Searching…' : 'Track parcel'}
            </button>
          </form>

          {error && (
            <p className="mt-3 text-[11px] text-rose-500 bg-rose-50/70 border border-rose-200 rounded-xl px-3 py-2">
              {error}
            </p>
          )}

          {!error && !loading && !data && (
            <p className="mt-4 text-[11px] text-slate-500">
              Tip: in this demo, you can try <span className="font-mono">TRK-MUM-DEL-003</span>{' '}
              to see a pre-populated journey.
            </p>
          )}

          {data && (
            <div className="mt-5 space-y-4 text-xs">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <p className="text-[11px] text-slate-500 mb-1">Tracking ID</p>
                  <p className="font-mono text-sm text-slate-800">{data.trackingId}</p>
                </div>
                <div>
                  <p className="text-[11px] text-slate-500 mb-1">Item</p>
                  <p className="text-sm text-slate-800">{data.itemName}</p>
                  <p className="text-[11px] text-slate-500">{data.itemCategory}</p>
                </div>
                <div>
                  <p className="text-[11px] text-slate-500 mb-1">Status</p>
                  <p className="text-sm text-slate-800">{data.status}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <p className="text-[11px] text-slate-500 mb-1">Origin</p>
                  <p className="text-sm text-slate-800">{data.originWarehouse ?? '—'}</p>
                </div>
                <div>
                  <p className="text-[11px] text-slate-500 mb-1">Current location</p>
                  <p className="text-sm text-slate-800">
                    {data.currentWarehouse ?? 'In transit'}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-slate-500 mb-1">Destination</p>
                  <p className="text-sm text-slate-800">
                    {data.destinationWarehouse ?? '—'}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <p className="text-[11px] text-slate-500 mb-1">Created at</p>
                  <p className="text-sm text-slate-800">
                    {new Date(data.createdAt).toLocaleString()}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-slate-500 mb-1">Time sent</p>
                  <p className="text-sm text-slate-800">
                    {data.sentAt ? new Date(data.sentAt).toLocaleString() : 'Not yet sent'}
                  </p>
                </div>
              </div>

              <div>
                <p className="text-[11px] text-slate-500 mb-2">
                  RFID checkpoints (customer view)
                </p>
                {data.checkpoints.length === 0 ? (
                  <p className="text-[11px] text-slate-400">
                    No RFID checkpoints have been registered for this parcel yet.
                  </p>
                ) : (
                  <div className="overflow-hidden rounded-2xl border border-white/60 bg-white/80">
                    <table className="min-w-full text-[11px]">
                      <thead className="bg-sky-50/80 text-slate-500">
                        <tr>
                          <th className="px-3 py-2 text-left font-medium">Warehouse</th>
                          <th className="px-3 py-2 text-left font-medium">
                            Checkpoint (RFID reader)
                          </th>
                          <th className="px-3 py-2 text-left font-medium">Time</th>
                          <th className="px-3 py-2 text-left font-medium">Breaking point</th>
                        </tr>
                      </thead>
                      <tbody>
                        {data.checkpoints.map((cp) => (
                          <tr key={cp.id} className="border-t border-white/60">
                            <td className="px-3 py-2 text-slate-700">
                              {cp.warehouse ?? '—'}
                            </td>
                            <td className="px-3 py-2 text-slate-700">
                              {cp.readerLocation}
                            </td>
                            <td className="px-3 py-2 text-slate-500">
                              {new Date(cp.timestamp).toLocaleString()}
                            </td>
                            <td className="px-3 py-2 text-slate-700">
                              {cp.breakingPoint ? 'Yes' : 'No'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              <p className="text-[10px] text-slate-500">
                This page is a read-only customer view. Warehouse admins can update parcel
                routing and add checkpoints from the internal dashboard.
              </p>
            </div>
          )}
        </GlassCard>
      </div>
    </div>
  )
}

