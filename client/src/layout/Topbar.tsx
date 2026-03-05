import { GlassCard } from '../components/GlassCard'
import type { User } from '../api'

interface TopbarProps {
  user: User | null
  onLogout: () => void
  liveStatus?: 'connected' | 'disconnected'
}

export function Topbar({ user, onLogout, liveStatus = 'connected' }: TopbarProps) {
  const statusColor =
    liveStatus === 'connected'
      ? 'bg-emerald-400'
      : 'bg-amber-400'

  return (
    <GlassCard hover={false} className="flex items-center justify-between px-5 py-3 mb-4">
      <div className="flex items-center gap-3">
        <div className={`h-2.5 w-2.5 rounded-full ${statusColor} animate-pulse`} />
        <div>
          <p className="text-xs font-semibold text-slate-700 tracking-[0.16em] uppercase">
            System Status
          </p>
          <p className="text-[11px] text-slate-500">
            {liveStatus === 'connected' ? 'RFID readers online' : 'Using cached data'}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        {user && (
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-full bg-gradient-to-br from-sky-400 to-sky-600 text-white text-xs flex items-center justify-center shadow-md">
              {user.name
                .split(' ')
                .map((n) => n[0])
                .join('')
                .slice(0, 2)
                .toUpperCase()}
            </div>
            <div className="leading-tight">
              <p className="text-xs font-medium text-slate-800">{user.name}</p>
              <p className="text-[11px] text-slate-500 capitalize">{user.role}</p>
            </div>
          </div>
        )}
        <button onClick={onLogout} className="btn-ghost text-[11px] px-3 py-1.5">
          Logout
        </button>
      </div>
    </GlassCard>
  )
}

