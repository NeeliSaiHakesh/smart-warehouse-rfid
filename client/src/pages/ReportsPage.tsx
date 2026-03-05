import { useEffect, useState } from 'react'
import { api } from '../api'
import { GlassCard } from '../components/GlassCard'

interface MovementPoint {
  date: string
  in: number
  out: number
}

interface MostMovedItem {
  tagId: string
  name: string
  moves: number
}

interface ReportsSummary {
  totalItems: number
  lowStock: number
  outOfStock: number
  dailyMovements: MovementPoint[]
  mostMoved: MostMovedItem[]
}

export function ReportsPage() {
  const [data, setData] = useState<ReportsSummary | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    async function load() {
      try {
        const res = await api.get<ReportsSummary>('/reports/summary')
        if (active) setData(res.data)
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

  async function handleExportCsv() {
    try {
      const res = await api.get('/reports/inventory.csv', {
        responseType: 'blob',
      })
      const url = window.URL.createObjectURL(res.data)
      const link = document.createElement('a')
      link.href = url
      link.download = 'inventory-report.csv'
      link.click()
      window.URL.revokeObjectURL(url)
    } catch (err) {
      console.error(err)
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-3">
        <div>
          <h1 className="text-xl md:text-2xl font-semibold text-slate-900">
            Reports & analytics
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            High-level movement trends and exportable inventory snapshots.
          </p>
        </div>
        <button
          onClick={handleExportCsv}
          className="btn-primary text-xs px-4 py-2"
        >
          Export inventory as CSV
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1.4fr,1fr] gap-4">
        <GlassCard className="px-4 py-4">
          <p className="text-xs font-medium text-slate-700 mb-2">
            Daily movements (last 7 days)
          </p>
          {loading || !data ? (
            <p className="text-xs text-slate-400">Loading…</p>
          ) : (
            <div className="space-y-1 text-[11px] text-slate-600">
              {data.dailyMovements.map((m) => (
                <div
                  key={m.date}
                  className="flex items-center gap-2"
                >
                  <span className="w-20 text-slate-500">{m.date}</span>
                  <div className="flex-1 flex items-center gap-1">
                    <div
                      className="h-1.5 rounded-full bg-emerald-300"
                      style={{ width: `${Math.min(m.in, 80)}%` }}
                    />
                    <span className="text-[10px] text-emerald-700">
                      IN {m.in}
                    </span>
                  </div>
                  <div className="flex-1 flex items-center gap-1">
                    <div
                      className="h-1.5 rounded-full bg-sky-300"
                      style={{ width: `${Math.min(m.out, 80)}%` }}
                    />
                    <span className="text-[10px] text-sky-700">
                      OUT {m.out}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </GlassCard>

        <GlassCard className="px-4 py-4">
          <p className="text-xs font-medium text-slate-700 mb-2">
            Most moved items
          </p>
          {loading || !data ? (
            <p className="text-xs text-slate-400">Loading…</p>
          ) : (
            <div className="space-y-1 text-[11px]">
              {data.mostMoved.map((item) => (
                <div
                  key={item.tagId}
                  className="flex items-center justify-between rounded-xl bg-white/60 border border-white/60 px-3 py-1.5"
                >
                  <div>
                    <p className="font-medium text-slate-700">{item.name}</p>
                    <p className="font-mono text-[10px] text-slate-500">
                      {item.tagId}
                    </p>
                  </div>
                  <p className="text-[11px] text-slate-500">
                    {item.moves} moves
                  </p>
                </div>
              ))}
            </div>
          )}
        </GlassCard>
      </div>
    </div>
  )
}

