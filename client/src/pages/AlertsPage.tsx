import { useEffect, useState } from 'react'
import { api, type AlertItem } from '../api'
import { GlassCard } from '../components/GlassCard'

export function AlertsPage() {
  const [alerts, setAlerts] = useState<AlertItem[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    async function load() {
      try {
        const res = await api.get<AlertItem[]>('/alerts')
        if (active) setAlerts(res.data)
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

  function badgeClasses(severity: AlertItem['severity']) {
    if (severity === 'high') {
      return 'bg-rose-50 text-rose-700 border-rose-200'
    }
    if (severity === 'medium') {
      return 'bg-amber-50 text-amber-700 border-amber-200'
    }
    return 'bg-sky-50 text-sky-700 border-sky-200'
  }

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl md:text-2xl font-semibold text-slate-900">
          Alerts & logs
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Color-coded events for unauthorized movement, low stock, and activity
          history.
        </p>
      </div>

      <GlassCard className="px-4 py-4">
        <div className="space-y-2">
          {loading ? (
            <p className="text-xs text-slate-400">Loading alerts…</p>
          ) : alerts.length === 0 ? (
            <p className="text-xs text-slate-400">No alerts at the moment.</p>
          ) : (
            alerts.map((a) => (
              <div
                key={a.id}
                className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 rounded-2xl bg-white/60 border border-white/60 px-3 py-2 text-xs"
              >
                <div className="flex items-start gap-2">
                  <span
                    className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] ${badgeClasses(
                      a.severity,
                    )}`}
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-current" />
                    {a.severity.toUpperCase()}
                  </span>
                  <p className="text-slate-700">{a.message}</p>
                </div>
                <p className="text-[11px] text-slate-500">
                  {new Date(a.timestamp).toLocaleString()}
                </p>
              </div>
            ))
          )}
        </div>
      </GlassCard>
    </div>
  )
}

