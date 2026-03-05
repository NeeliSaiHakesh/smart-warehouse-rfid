import React, { useEffect, useState } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import './App.css'
import type { User } from './api'
import { api } from './api'
import { Sidebar } from './layout/Sidebar'
import { Topbar } from './layout/Topbar'
import { LoginPage } from './pages/LoginPage'
import { DashboardPage } from './pages/DashboardPage'
import { InventoryPage } from './pages/InventoryPage'
import { TrackingPage } from './pages/TrackingPage'
import { AlertsPage } from './pages/AlertsPage'
import { ReportsPage } from './pages/ReportsPage'
import { SettingsPage } from './pages/SettingsPage'
import { ParcelsPage } from './pages/ParcelsPage'
import { CustomerTrackPage } from './pages/CustomerTrackPage'
import { BrandingProvider } from './branding'

type Role = 'admin' | 'staff' | 'super-admin'

function ProtectedRoute({
  user,
  children,
}: {
  user: User | null
  children: React.ReactElement
}) {
  if (!user) {
    return <Navigate to="/login" replace />
  }
  return children
}

function AppShell({ user, onLogout }: { user: User; onLogout: () => void }) {
  return (
    <div className="min-h-screen flex flex-col lg:flex-row px-3 md:px-6 py-4">
      <Sidebar />
      <div className="flex-1 flex flex-col gap-3">
        <Topbar user={user} onLogout={onLogout} />
        <main className="flex-1">
          <Routes>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route
              path="/inventory"
              element={<InventoryPage role={user.role as Role} />}
            />
            <Route path="/parcels" element={<ParcelsPage user={user} />} />
            <Route path="/tracking" element={<TrackingPage />} />
            <Route path="/alerts" element={<AlertsPage />} />
            <Route path="/reports" element={<ReportsPage />} />
            <Route path="/settings" element={<SettingsPage user={user} />} />
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </main>
      </div>
    </div>
  )
}

function App() {
  const [user, setUser] = useState<User | null>(null)
  const [bootstrapping, setBootstrapping] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('rfid_token')
    if (!token) {
      setBootstrapping(false)
      return
    }
    async function loadMe() {
      try {
        const res = await api.get<User>('/auth/me')
        setUser(res.data)
      } catch (err) {
        console.error(err)
        localStorage.removeItem('rfid_token')
      } finally {
        setBootstrapping(false)
      }
    }
    loadMe()
  }, [])

  function handleLogout() {
    localStorage.removeItem('rfid_token')
    setUser(null)
  }

  if (bootstrapping) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="glass-card px-6 py-4 text-xs text-slate-500">
          Initializing dashboard…
        </div>
      </div>
    )
  }

  return (
    <BrandingProvider>
      <BrowserRouter>
        <Routes>
          <Route
            path="/login"
            element={user ? <Navigate to="/dashboard" replace /> : <LoginPage onLogin={(u) => setUser(u)} />}
          />
          <Route path="/track" element={<CustomerTrackPage />} />
          <Route
            path="/*"
            element={
              <ProtectedRoute user={user}>
                {user ? <AppShell user={user} onLogout={handleLogout} /> : <></>}
              </ProtectedRoute>
            }
          />
        </Routes>
      </BrowserRouter>
    </BrandingProvider>
  )
}

export default App
