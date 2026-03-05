import { useEffect, useRef, useState } from 'react'
import { io, Socket } from 'socket.io-client'
import { API_BASE_URL, type RfidScanEvent } from '../api'
import { GlassCard } from '../components/GlassCard'

interface TrackedRow extends RfidScanEvent {
  isNew: boolean
}

export function TrackingPage() {
  const [events, setEvents] = useState<TrackedRow[]>([])
  const [connected, setConnected] = useState(false)
  const lastTagRef = useRef<string | null>(null)
  const debounceTimeout = useRef<number | null>(null)

  useEffect(() => {
    const socket: Socket = io(API_BASE_URL, {
      transports: ['websocket'],
    })

    socket.on('connect', () => setConnected(true))
    socket.on('disconnect', () => setConnected(false))

    socket.on('rfid-scan', (payload: RfidScanEvent) => {
      // Debounce duplicate rapid reads of the same tag
      if (lastTagRef.current === payload.tagId) {
        window.clearTimeout(debounceTimeout.current ?? undefined)
        debounceTimeout.current = window.setTimeout(() => {
          setEvents((prev) => [
            { ...payload, isNew: true },
            ...prev.map((p) => ({ ...p, isNew: false })),
          ])
          lastTagRef.current = payload.tagId
        }, 400)
      } else {
        lastTagRef.current = payload.tagId
        setEvents((prev) => [
          { ...payload, isNew: true },
          ...prev.map((p) => ({ ...p, isNew: false })),
        ])
      }
    })

    return () => {
      socket.disconnect()
    }
  }, [])

  return (
    <div className="space-y-4">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-3">
        <div>
          <h1 className="text-xl md:text-2xl font-semibold text-slate-900">
            Live RFID tracking
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Real-time stream of tag reads across all configured readers.
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <span
            className={`h-2.5 w-2.5 rounded-full ${
              connected ? 'bg-emerald-400' : 'bg-amber-400'
            } animate-pulse`}
          />
          <span className="text-slate-500">
            {connected ? 'WebSocket connected' : 'WebSocket disconnected'}
          </span>
        </div>
      </div>

      <GlassCard className="px-4 py-4">
        <div className="overflow-auto rounded-2xl border border-white/40 bg-white/40">
          <table className="min-w-full text-xs">
            <thead className="bg-sky-50/80 text-slate-500">
              <tr>
                <th className="px-3 py-2 text-left font-medium">Tag ID</th>
                <th className="px-3 py-2 text-left font-medium">Reader location</th>
                <th className="px-3 py-2 text-left font-medium">Timestamp</th>
              </tr>
            </thead>
            <tbody>
              {events.length === 0 ? (
                <tr>
                  <td
                    colSpan={3}
                    className="px-3 py-6 text-center text-slate-400"
                  >
                    Waiting for RFID events from the backend…
                  </td>
                </tr>
              ) : (
                events.map((ev, index) => (
                  <tr
                    key={index}
                    className={`border-t border-white/40 transition-colors duration-500 ${
                      ev.isNew ? 'bg-sky-50/80' : ''
                    }`}
                  >
                    <td className="px-3 py-2 font-mono text-[11px] text-slate-700">
                      {ev.tagId}
                    </td>
                    <td className="px-3 py-2 text-slate-700">
                      {ev.readerLocation}
                    </td>
                    <td className="px-3 py-2 text-slate-500">
                      {new Date(ev.timestamp).toLocaleTimeString()}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </GlassCard>
    </div>
  )
}

