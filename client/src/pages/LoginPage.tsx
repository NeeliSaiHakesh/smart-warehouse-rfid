import { type FormEvent, useState } from 'react'
import { api, type User } from '../api'
import { GlassCard } from '../components/GlassCard'
import { useBranding } from '../branding'

interface LoginPageProps {
  onLogin: (user: User) => void
}

export function LoginPage({ onLogin }: LoginPageProps) {
  const { branding } = useBranding()
  const [email, setEmail] = useState('admin@warehouse.demo')
  const [password, setPassword] = useState('admin123')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setIsLoading(true)
    setError(null)
    try {
      const res = await api.post('/auth/login', { email, password })
      const { user, token } = res.data as { user: User; token: string }
      localStorage.setItem('rfid_token', token)
      onLogin(user)
    } catch (err) {
      console.error(err)
      setError('Invalid credentials. Try the demo accounts below.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="max-w-5xl w-full grid lg:grid-cols-[1.1fr,1fr] gap-6 items-center">
        <div className="space-y-4">
          <p className="text-xs uppercase tracking-[0.18em] text-sky-500 font-semibold">
            {branding.appName}
          </p>
          <h1 className="text-3xl md:text-4xl font-semibold text-slate-900 leading-tight">
            Real-time inventory tracking
            <span className="block text-slate-500 text-lg mt-2">
              Secure dashboard for RFID-enabled warehouses.
            </span>
          </h1>
          <ul className="mt-4 space-y-2 text-sm text-slate-600">
            <li>• Live movement of tagged items</li>
            <li>• Role-based access for admins and staff</li>
            <li>• Alerts, logs, and analytics for demos</li>
          </ul>
        </div>

        <GlassCard hover className="px-6 py-6">
          <h2 className="text-lg font-semibold text-slate-900 mb-1">Sign in</h2>
          <p className="text-xs text-slate-500 mb-4">
            Use the preconfigured demo accounts for your presentation.
          </p>

          {error && (
            <div className="mb-3 rounded-xl border border-rose-200 bg-rose-50/70 px-3 py-2 text-xs text-rose-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Email
              </label>
              <input
                type="email"
                className="w-full rounded-xl border border-white/60 bg-white/70 px-3 py-2 text-sm text-slate-800 shadow-sm outline-none focus:ring-2 focus:ring-sky-300 focus:border-sky-300"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Password
              </label>
              <input
                type="password"
                className="w-full rounded-xl border border-white/60 bg-white/70 px-3 py-2 text-sm text-slate-800 shadow-sm outline-none focus:ring-2 focus:ring-sky-300 focus:border-sky-300"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="btn-primary w-full justify-center mt-2 disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {isLoading ? 'Signing in…' : 'Sign in'}
            </button>
          </form>

          <div className="mt-5 border-t border-white/60 pt-3 text-[11px] text-slate-500">
            <p className="font-medium text-slate-600 mb-1">Demo accounts</p>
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
    </div>
  )
}

