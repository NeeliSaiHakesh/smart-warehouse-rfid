import { NavLink } from 'react-router-dom'
import { GlassCard } from '../components/GlassCard'
import { useBranding } from '../branding'

const navItems = [
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/inventory', label: 'Inventory' },
  { to: '/parcels', label: 'Parcels' },
  { to: '/tracking', label: 'RFID Tracking' },
  { to: '/alerts', label: 'Alerts & Logs' },
  { to: '/reports', label: 'Reports' },
  { to: '/settings', label: 'Settings' },
]

export function Sidebar() {
  const { branding } = useBranding()

  return (
    <div className="hidden lg:flex lg:flex-col lg:w-64 lg:pr-4">
      <GlassCard hover className="h-full flex flex-col px-4 py-5">
        <div className="flex items-center gap-3 pb-4 border-b border-white/40 mb-4">
          <div className="h-9 w-9 rounded-2xl bg-sky-500/90 flex items-center justify-center text-xs font-semibold text-white shadow-md overflow-hidden">
            {branding.logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={branding.logoUrl}
                alt={branding.shortName}
                className="h-full w-full object-cover"
              />
            ) : (
              branding.shortName
            )}
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.15em] text-sky-500 font-semibold">
              {branding.appName}
            </p>
            <p className="text-[11px] text-slate-500">Real-time inventory</p>
          </div>
        </div>

        <nav className="flex-1 space-y-1 text-sm">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                [
                  'flex items-center justify-between rounded-xl px-3 py-2 transition-colors duration-200',
                  'text-slate-600 hover:text-sky-600',
                  isActive
                    ? 'bg-white/70 text-sky-600 font-medium shadow-[0_10px_25px_rgba(148,163,184,0.35)]'
                    : 'bg-transparent',
                ].join(' ')
              }
            >
              <span>{item.label}</span>
              <span className="h-1.5 w-1.5 rounded-full bg-sky-400/70" />
            </NavLink>
          ))}
        </nav>

        <div className="mt-6 pt-4 border-t border-white/40 text-[11px] text-slate-500">
          <p className="font-medium text-slate-600">Demo credentials</p>
          <p>Super admin: super@warehouse.demo / super123</p>
          <p>Delhi admin: delhi.admin@warehouse.demo / delhi123</p>
          <p>Hyderabad admin: hyderabad.admin@warehouse.demo / hyd123</p>
          <p>Chennai admin: chennai.admin@warehouse.demo / chennai123</p>
          <p>Bangalore admin: bangalore.admin@warehouse.demo / blr123</p>
          <p>Mumbai admin: mumbai.admin@warehouse.demo / mumbai123</p>
          <p>Staff (Delhi): staff.delhi@warehouse.demo / staffdelhi</p>
          <p>Staff (Hyderabad): staff.hyderabad@warehouse.demo / staffhyd</p>
          <p>Staff (Chennai): staff.chennai@warehouse.demo / staffchn</p>
          <p>Staff (Mumbai): staff.mumbai@warehouse.demo / staffmum</p>
        </div>
      </GlassCard>
    </div>
  )
}

