import { useEffect, useState } from 'react'
import { GlassCard } from '../components/GlassCard'
import { api } from '../api'

interface DashboardSummary {
  totalItems: number
  itemsInToday: number
  itemsOutToday: number
  lowStockCount: number
  lastScanned: {
    tagId: string
    readerLocation: string
    timestamp: string
  } | null
  liveStatus: 'connected' | 'disconnected'
}

export function DashboardPage() {
  const [summary, setSummary] = useState<DashboardSummary | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let isMounted = true
    async function load() {
      try {
        const res = await api.get<DashboardSummary>('/dashboard/summary')
        if (isMounted) setSummary(res.data)
      } catch (err) {
        console.error(err)
      } finally {
        if (isMounted) setLoading(false)
      }
    }
    load()
    const interval = setInterval(load, 10000)
    return () => {
      isMounted = false
      clearInterval(interval)
    }
  }, [])

  const cards = [
    {
      label: 'Total items in inventory',
      value: summary?.totalItems ?? 0,
    },
    {
      label: 'Items checked in today',
      value: summary?.itemsInToday ?? 0,
    },
    {
      label: 'Items checked out today',
      value: summary?.itemsOutToday ?? 0,
    },
    {
      label: 'Low stock SKUs',
      value: summary?.lowStockCount ?? 0,
    },
  ]

  return (
    <div className="space-y-4">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-3">
        <div>
          <h1 className="text-xl md:text-2xl font-semibold text-slate-900">
            Overview
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Live snapshot of your RFID-enabled warehouse.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {cards.map((card) => (
          <GlassCard key={card.label} className="px-4 py-3">
            <p className="text-[11px] text-slate-500 mb-1">{card.label}</p>
            <p className="text-2xl font-semibold text-slate-900">
              {loading ? '–' : card.value.toLocaleString()}
            </p>
          </GlassCard>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[1.4fr,1fr] gap-4">
        <GlassCard className="px-4 py-4">
          <div className="flex items-center justify-between mb-3">
            <div>
              <p className="text-xs font-medium text-slate-700">RFID heartbeat</p>
              <p className="text-[11px] text-slate-500">
                Latest tag seen by any reader.
              </p>
            </div>
          </div>

          {summary?.lastScanned ? (
            <div className="rounded-xl bg-sky-50/80 border border-sky-100 px-3 py-3 text-xs text-slate-700 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div>
                <p className="text-[11px] text-slate-500">Tag ID</p>
                <p className="font-mono text-sm text-slate-800">
                  {summary.lastScanned.tagId}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-slate-500">Reader location</p>
                <p className="text-sm text-slate-800">
                  {summary.lastScanned.readerLocation}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-slate-500">Timestamp</p>
                <p className="text-sm text-slate-800">
                  {new Date(summary.lastScanned.timestamp).toLocaleTimeString()}
                </p>
              </div>
            </div>
          ) : (
            <div className="h-20 flex items-center justify-center text-xs text-slate-400">
              Waiting for first RFID scan…
            </div>
          )}
        </GlassCard>

        <GlassCard className="px-4 py-4">
          <p className="text-xs font-medium text-slate-700 mb-2">
            Demo notes
          </p>
          <p className="text-[11px] text-slate-500 leading-relaxed">
            This dashboard is backed by a Node + Express mock API and WebSocket
            stream. RFID reads are simulated every few seconds so you can safely
            demonstrate real-time movement, alerts, and analytics without
            hardware connected.
          </p>
        </GlassCard>
      </div>
    </div>
  )
}

