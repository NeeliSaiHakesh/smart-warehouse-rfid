import React, { createContext, useContext, useEffect, useState } from 'react'
import { api } from './api'

export interface Branding {
  appName: string
  shortName: string
  logoUrl: string
  primaryColor: string
  customerTitle: string
  customerSubtitle: string
}

interface BrandingContextValue {
  branding: Branding
  setBranding: (value: Branding) => void
  loading: boolean
}

const defaultBranding: Branding = {
  appName: 'RFID Smart Warehouse',
  shortName: 'RFID',
  logoUrl: '',
  primaryColor: '#0ea5e9',
  customerTitle: 'Smart Parcel Tracking',
  customerSubtitle:
    'Track your shipment across our RFID-enabled warehouse network.',
}

const BrandingContext = createContext<BrandingContextValue>({
  branding: defaultBranding,
  // eslint-disable-next-line @typescript-eslint/no-empty-function
  setBranding: () => {},
  loading: true,
})

export function BrandingProvider({ children }: { children: React.ReactNode }) {
  const [branding, setBranding] = useState<Branding>(defaultBranding)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    async function load() {
      try {
        const res = await api.get<Branding>('/branding')
        if (active) setBranding(res.data)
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

  return (
    <BrandingContext.Provider value={{ branding, setBranding, loading }}>
      {children}
    </BrandingContext.Provider>
  )
}

export function useBranding() {
  return useContext(BrandingContext)
}

