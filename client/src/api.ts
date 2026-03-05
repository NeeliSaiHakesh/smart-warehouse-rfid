import axios from 'axios'

export const API_BASE_URL = `http://${window.location.hostname}:4000`

export const api = axios.create({
  baseURL: `${API_BASE_URL}/api`,
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('rfid_token')
  if (token) {
    config.headers = config.headers ?? {}
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

export interface User {
  id: string
  name: string
  email: string
  role: 'admin' | 'staff' | 'super-admin'
  warehouseId: string | null
}

export interface InventoryItem {
  tagId: string
  name: string
  category: string
  quantity: number
  location: string
  status: 'In stock' | 'Low' | 'Out'
}

export interface AlertItem {
  id: string
  type: string
  message: string
  severity: 'low' | 'medium' | 'high'
  timestamp: string
}

export interface RfidScanEvent {
  tagId: string
  readerLocation: string
  timestamp: string
}

export interface Warehouse {
  id: string
  name: string
}

export interface ParcelCheckpoint {
  id: string
  warehouseId: string
  readerLocation: string
  timestamp: string
  note?: string
  breakingPoint?: boolean
}

export interface Parcel {
  id: string
  trackingId: string
  tagId: string
  itemName: string
  itemCategory: string
  originWarehouseId: string
  currentWarehouseId: string
  destinationWarehouseId: string
  status: string
  createdAt: string
  sentAt: string | null
  checkpoints: ParcelCheckpoint[]
}

export interface PublicParcelCheckpoint {
  id: string
  warehouse: string | null
  readerLocation: string
  timestamp: string
  note?: string
  breakingPoint: boolean
}

export interface PublicParcelView {
  trackingId: string
  itemName: string
  itemCategory: string
  status: string
  originWarehouse: string | null
  currentWarehouse: string | null
  destinationWarehouse: string | null
  createdAt: string
  sentAt: string | null
  checkpoints: PublicParcelCheckpoint[]
}

export interface Branding {
  appName: string
  shortName: string
  logoUrl: string
  primaryColor: string
  customerTitle: string
  customerSubtitle: string
}

