import { useState } from 'react'
import { GlassCard } from '../components/GlassCard'
import type { User } from '../api'
import { api } from '../api'
import { useBranding } from '../branding'

export function SettingsPage({ user }: { user: User }) {
  const { branding, setBranding } = useBranding()
  const [form, setForm] = useState({
    appName: branding.appName,
    shortName: branding.shortName,
    logoUrl: branding.logoUrl,
    primaryColor: branding.primaryColor,
    customerTitle: branding.customerTitle,
    customerSubtitle: branding.customerSubtitle,
  })
  const [savingBranding, setSavingBranding] = useState(false)
  const isSuperAdmin = user.role === 'super-admin'

  async function handleBrandingSave(e: React.FormEvent) {
    e.preventDefault()
    if (!isSuperAdmin) return
    setSavingBranding(true)
    try {
      const res = await api.put('/branding', form)
      setBranding(res.data)
    } catch (err) {
      console.error(err)
      window.alert('Unable to save branding. Please try again.')
    } finally {
      setSavingBranding(false)
    }
  }
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl md:text-2xl font-semibold text-slate-900">
          Settings
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Configure RFID readers, alert thresholds, and user access policies for
          your demo.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {isSuperAdmin && (
          <GlassCard className="px-4 py-4">
            <p className="text-xs font-medium text-slate-700 mb-2">
              Branding & customisation (super admin)
            </p>
            <p className="text-[11px] text-slate-500 mb-3">
              Update the app name, logo, and customer tracking copy so this demo feels
              like your own product. Changes apply instantly to all users.
            </p>
            <form onSubmit={handleBrandingSave} className="space-y-3 text-[11px]">
              <div>
                <label className="block text-slate-600 mb-1">App name</label>
                <input
                  className="w-full rounded-xl border border-white/60 bg-white/70 px-3 py-2 text-xs text-slate-800 outline-none focus:ring-2 focus:ring-sky-300"
                  value={form.appName}
                  onChange={(e) => setForm((f) => ({ ...f, appName: e.target.value }))}
                />
              </div>
              <div>
                <label className="block text-slate-600 mb-1">Short name / initials</label>
                <input
                  className="w-full rounded-xl border border-white/60 bg-white/70 px-3 py-2 text-xs text-slate-800 outline-none focus:ring-2 focus:ring-sky-300"
                  value={form.shortName}
                  onChange={(e) => setForm((f) => ({ ...f, shortName: e.target.value }))}
                />
              </div>
              <div>
                <label className="block text-slate-600 mb-1">Logo URL (square)</label>
                <input
                  className="w-full rounded-xl border border-white/60 bg-white/70 px-3 py-2 text-xs text-slate-800 outline-none focus:ring-2 focus:ring-sky-300"
                  value={form.logoUrl}
                  onChange={(e) => setForm((f) => ({ ...f, logoUrl: e.target.value }))}
                  placeholder="https://…"
                />
              </div>
              <div>
                <label className="block text-slate-600 mb-1">Primary accent color</label>
                <input
                  className="w-full rounded-xl border border-white/60 bg-white/70 px-3 py-2 text-xs text-slate-800 outline-none focus:ring-2 focus:ring-sky-300"
                  value={form.primaryColor}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, primaryColor: e.target.value }))
                  }
                  placeholder="#0ea5e9"
                />
              </div>
              <div>
                <label className="block text-slate-600 mb-1">
                  Customer tracking title
                </label>
                <input
                  className="w-full rounded-xl border border-white/60 bg-white/70 px-3 py-2 text-xs text-slate-800 outline-none focus:ring-2 focus:ring-sky-300"
                  value={form.customerTitle}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, customerTitle: e.target.value }))
                  }
                />
              </div>
              <div>
                <label className="block text-slate-600 mb-1">
                  Customer tracking subtitle
                </label>
                <input
                  className="w-full rounded-xl border border-white/60 bg-white/70 px-3 py-2 text-xs text-slate-800 outline-none focus:ring-2 focus:ring-sky-300"
                  value={form.customerSubtitle}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, customerSubtitle: e.target.value }))
                  }
                />
              </div>
              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  disabled={savingBranding}
                  className="btn-primary text-[11px] px-4 py-1.5 disabled:opacity-70 disabled:cursor-not-allowed"
                >
                  {savingBranding ? 'Saving…' : 'Save branding'}
                </button>
              </div>
            </form>
          </GlassCard>
        )}
        <GlassCard className="px-4 py-4">
          <p className="text-xs font-medium text-slate-700 mb-2">
            RFID reader configuration
          </p>
          <p className="text-[11px] text-slate-500 mb-3">
            In a production deployment this section would sync with reader
            firmware or an IoT platform. For this project, it documents your
            assumptions and demonstrates awareness of integration points.
          </p>
          <ul className="text-[11px] text-slate-600 list-disc list-inside space-y-1">
            <li>Ingress readers at Gate A, Gate B, and Loading Dock</li>
            <li>Heartbeat interval: 5 seconds (simulated)</li>
            <li>Duplicate read debounce: 400 ms (frontend)</li>
          </ul>
        </GlassCard>

        <GlassCard className="px-4 py-4">
          <p className="text-xs font-medium text-slate-700 mb-2">
            Alert thresholds
          </p>
          <ul className="text-[11px] text-slate-600 list-disc list-inside space-y-1">
            <li>Low stock when quantity &lt;= 10 units</li>
            <li>Unauthorized movement when tag read outside allowed zones</li>
            <li>Realtime notifications surfaced on the Alerts & logs page</li>
          </ul>
        </GlassCard>

        <GlassCard className="px-4 py-4 lg:col-span-2">
          <p className="text-xs font-medium text-slate-700 mb-2">
            User management overview
          </p>
          <p className="text-[11px] text-slate-500 mb-2">
            This demo ships with three roles:
          </p>
          <ul className="text-[11px] text-slate-600 list-disc list-inside space-y-1 mb-3">
            <li>
              <span className="font-semibold">Super admin</span> – full access across all
              warehouses, including forwarding parcels between any locations.
            </li>
            <li>
              <span className="font-semibold">Admin</span> – manages a single warehouse,
              including local inventory, parcel forwarding, and configuration.
            </li>
            <li>
              <span className="font-semibold">Staff</span> – operational staff for a
              given warehouse with read access and limited actions.
            </li>
          </ul>
          <p className="text-[11px] text-slate-500">
            You are currently signed in as{' '}
            <span className="font-medium text-slate-700">
              {user.name} ({user.role})
            </span>
            . For a viva or demo, you can quickly show role-based access by
            logging in as the alternative account.
          </p>
        </GlassCard>
      </div>
    </div>
  )
}

