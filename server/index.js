const express = require('express')
const cors = require('cors')
const jwt = require('jsonwebtoken')
const bcrypt = require('bcryptjs')
const http = require('http')
const { Server } = require('socket.io')

const app = express()
const server = http.createServer(app)
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
  },
})

const PORT = process.env.PORT || 4000
const JWT_SECRET = process.env.JWT_SECRET || 'demo-warehouse-secret'

app.use(cors())
app.use(express.json())

// --- Mock "database" -------------------------------------------------

// In-memory demo users. In a real system these would live in a database.
// Roles:
// - super-admin: full access across all warehouses
// - admin: manages a specific warehouse
// - staff: operational staff for a specific warehouse
const users = [
  {
    id: 'u-super',
    name: 'Super Admin',
    email: 'super@warehouse.demo',
    role: 'super-admin',
    warehouseId: null,
    // password: super123
    passwordHash: bcrypt.hashSync('super123', 8),
  },
  {
    id: 'u-delhi-admin',
    name: 'Delhi Admin',
    email: 'delhi.admin@warehouse.demo',
    role: 'admin',
    warehouseId: 'delhi',
    // password: delhi123
    passwordHash: bcrypt.hashSync('delhi123', 8),
  },
  {
    id: 'u-hyd-admin',
    name: 'Hyderabad Admin',
    email: 'hyderabad.admin@warehouse.demo',
    role: 'admin',
    warehouseId: 'hyderabad',
    // password: hyd123
    passwordHash: bcrypt.hashSync('hyd123', 8),
  },
  {
    id: 'u-chennai-admin',
    name: 'Chennai Admin',
    email: 'chennai.admin@warehouse.demo',
    role: 'admin',
    warehouseId: 'chennai',
    // password: chennai123
    passwordHash: bcrypt.hashSync('chennai123', 8),
  },
  {
    id: 'u-blr-admin',
    name: 'Bangalore Admin',
    email: 'bangalore.admin@warehouse.demo',
    role: 'admin',
    warehouseId: 'bangalore',
    // password: blr123
    passwordHash: bcrypt.hashSync('blr123', 8),
  },
  {
    id: 'u-mumbai-admin',
    name: 'Mumbai Admin',
    email: 'mumbai.admin@warehouse.demo',
    role: 'admin',
    warehouseId: 'mumbai',
    // password: mumbai123
    passwordHash: bcrypt.hashSync('mumbai123', 8),
  },
  // Demo staff accounts (4x) mapped to different warehouses
  {
    id: 'u-staff-1',
    name: 'Staff Delhi',
    email: 'staff.delhi@warehouse.demo',
    role: 'staff',
    warehouseId: 'delhi',
    // password: staffdelhi
    passwordHash: bcrypt.hashSync('staffdelhi', 8),
  },
  {
    id: 'u-staff-2',
    name: 'Staff Hyderabad',
    email: 'staff.hyderabad@warehouse.demo',
    role: 'staff',
    warehouseId: 'hyderabad',
    // password: staffhyd
    passwordHash: bcrypt.hashSync('staffhyd', 8),
  },
  {
    id: 'u-staff-3',
    name: 'Staff Chennai',
    email: 'staff.chennai@warehouse.demo',
    role: 'staff',
    warehouseId: 'chennai',
    // password: staffchn
    passwordHash: bcrypt.hashSync('staffchn', 8),
  },
  {
    id: 'u-staff-4',
    name: 'Staff Mumbai',
    email: 'staff.mumbai@warehouse.demo',
    role: 'staff',
    warehouseId: 'mumbai',
    // password: staffmum
    passwordHash: bcrypt.hashSync('staffmum', 8),
  },
]

let inventory = [
  {
    tagId: 'RFID-1001',
    name: 'Industrial Drill',
    category: 'Tools',
    quantity: 24,
    location: 'Rack A1 / Zone 1',
    status: 'In stock',
  },
  {
    tagId: 'RFID-1002',
    name: 'Safety Helmet',
    category: 'Safety',
    quantity: 8,
    location: 'Rack B3 / Zone 2',
    status: 'Low',
  },
  {
    tagId: 'RFID-1003',
    name: 'Pallet Jack',
    category: 'Equipment',
    quantity: 0,
    location: 'Dock / Zone 4',
    status: 'Out',
  },
]

// Warehouses participating in the parcel network
const warehouses = [
  { id: 'delhi', name: 'Delhi' },
  { id: 'hyderabad', name: 'Hyderabad' },
  { id: 'chennai', name: 'Chennai' },
  { id: 'bangalore', name: 'Bangalore' },
  { id: 'mumbai', name: 'Mumbai' },
]

// Very lightweight parcel model so you can demo end-to-end movement.
// Each parcel is associated with an RFID tag and moves between warehouses.
let parcels = [
  {
    id: 'p1',
    trackingId: 'TRK-DEL-HYD-001',
    tagId: 'RFID-1001',
    itemName: 'Industrial Drill',
    itemCategory: 'Tools',
    originWarehouseId: 'delhi',
    currentWarehouseId: 'delhi',
    destinationWarehouseId: 'hyderabad',
    status: 'Ready for dispatch',
    createdAt: new Date().toISOString(),
    sentAt: null,
    checkpoints: [],
  },
  {
    id: 'p2',
    trackingId: 'TRK-CHN-BLR-002',
    tagId: 'RFID-1002',
    itemName: 'Safety Helmet',
    itemCategory: 'Safety',
    originWarehouseId: 'chennai',
    currentWarehouseId: 'chennai',
    destinationWarehouseId: 'bangalore',
    status: 'In warehouse',
    createdAt: new Date().toISOString(),
    sentAt: null,
    checkpoints: [],
  },
  {
    id: 'p3',
    trackingId: 'TRK-MUM-DEL-003',
    tagId: 'RFID-1003',
    itemName: 'Pallet Jack',
    itemCategory: 'Equipment',
    originWarehouseId: 'mumbai',
    currentWarehouseId: 'mumbai',
    destinationWarehouseId: 'delhi',
    status: 'In transit',
    createdAt: new Date(Date.now() - 6 * 3600 * 1000).toISOString(),
    sentAt: new Date(Date.now() - 5 * 3600 * 1000).toISOString(),
    checkpoints: [
      {
        id: 'cp-1',
        warehouseId: 'mumbai',
        readerLocation: 'Gate A',
        timestamp: new Date(Date.now() - 5 * 3600 * 1000).toISOString(),
        note: 'Dispatched from Mumbai warehouse',
        breakingPoint: false,
      },
      {
        id: 'cp-2',
        warehouseId: 'mumbai',
        readerLocation: 'Loading Dock',
        timestamp: new Date(Date.now() - 4.5 * 3600 * 1000).toISOString(),
        note: 'Loaded on outbound vehicle',
        breakingPoint: false,
      },
    ],
  },
  {
    id: 'p4',
    trackingId: 'TRK-DEL-MUM-004',
    tagId: 'RFID-1001',
    itemName: 'Industrial Drill',
    itemCategory: 'Tools',
    originWarehouseId: 'delhi',
    currentWarehouseId: 'hyderabad',
    destinationWarehouseId: 'mumbai',
    status: 'In transit',
    createdAt: new Date(Date.now() - 2 * 3600 * 1000).toISOString(),
    sentAt: new Date(Date.now() - 90 * 60 * 1000).toISOString(),
    checkpoints: [
      {
        id: 'cp-4-1',
        warehouseId: 'delhi',
        readerLocation: 'Gate B',
        timestamp: new Date(Date.now() - 2 * 3600 * 1000).toISOString(),
        note: 'Left Delhi hub',
        breakingPoint: false,
      },
      {
        id: 'cp-4-2',
        warehouseId: 'hyderabad',
        readerLocation: 'Inbound Dock',
        timestamp: new Date(Date.now() - 60 * 60 * 1000).toISOString(),
        note: 'Arrived at Hyderabad transit center',
        breakingPoint: false,
      },
    ],
  },
  {
    id: 'p5',
    trackingId: 'TRK-HYD-CHN-005',
    tagId: 'RFID-1002',
    itemName: 'Safety Helmet',
    itemCategory: 'Safety',
    originWarehouseId: 'hyderabad',
    currentWarehouseId: 'chennai',
    destinationWarehouseId: 'chennai',
    status: 'Arrived at destination',
    createdAt: new Date(Date.now() - 24 * 3600 * 1000).toISOString(),
    sentAt: new Date(Date.now() - 23 * 3600 * 1000).toISOString(),
    checkpoints: [
      {
        id: 'cp-5-1',
        warehouseId: 'hyderabad',
        readerLocation: 'Gate A',
        timestamp: new Date(Date.now() - 23.5 * 3600 * 1000).toISOString(),
        note: 'Dispatched from Hyderabad',
        breakingPoint: false,
      },
      {
        id: 'cp-5-2',
        warehouseId: 'chennai',
        readerLocation: 'Loading Dock',
        timestamp: new Date(Date.now() - 23 * 3600 * 1000).toISOString(),
        note: 'Received at Chennai warehouse',
        breakingPoint: false,
      },
    ],
  },
]

let alerts = [
  {
    id: 'a1',
    type: 'unauthorized',
    message: 'Unauthorized removal detected at Dock / Zone 4',
    severity: 'high',
    timestamp: new Date().toISOString(),
  },
  {
    id: 'a2',
    type: 'low-stock',
    message: 'Safety Helmet below threshold on Rack B3 / Zone 2',
    severity: 'medium',
    timestamp: new Date(Date.now() - 3600 * 1000).toISOString(),
  },
]

let movementLogs = []

// Simple branding configuration so the super admin can customise
// the look-and-feel (names, logo, customer portal copy).
let branding = {
  appName: 'RFID Smart Warehouse',
  shortName: 'RFID',
  logoUrl: '',
  primaryColor: '#0ea5e9',
  customerTitle: 'Smart Parcel Tracking',
  customerSubtitle:
    'Track your shipment across our RFID-enabled warehouse network.',
}

// --- Helpers ---------------------------------------------------------

function createToken(user) {
  return jwt.sign(
    {
      sub: user.id,
      role: user.role,
      name: user.name,
      email: user.email,
      warehouseId: user.warehouseId ?? null,
    },
    JWT_SECRET,
    { expiresIn: '8h' },
  )
}

function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization
  if (!authHeader?.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Missing token' })
  }
  const token = authHeader.slice(7)
  try {
    const decoded = jwt.verify(token, JWT_SECRET)
    req.user = decoded
    next()
  } catch (err) {
    return res.status(401).json({ message: 'Invalid or expired token' })
  }
}

function requireAdmin(req, res, next) {
  if (req.user?.role !== 'admin' && req.user?.role !== 'super-admin') {
    return res.status(403).json({ message: 'Admin access required' })
  }
  next()
}

function requireSuperAdmin(req, res, next) {
  if (req.user?.role !== 'super-admin') {
    return res.status(403).json({ message: 'Super admin access required' })
  }
  next()
}

// --- Auth routes -----------------------------------------------------

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body
  const user = users.find((u) => u.email === email)
  if (!user) {
    return res.status(401).json({ message: 'Invalid credentials' })
  }
  const ok = bcrypt.compareSync(password, user.passwordHash)
  if (!ok) {
    return res.status(401).json({ message: 'Invalid credentials' })
  }
  const token = createToken(user)
  res.json({
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      warehouseId: user.warehouseId ?? null,
    },
  })
})

app.get('/api/auth/me', authMiddleware, (req, res) => {
  const user = users.find((u) => u.id === req.user.sub)
  if (!user) return res.status(404).json({ message: 'User not found' })
  res.json({
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    warehouseId: user.warehouseId ?? null,
  })
})

// --- Inventory APIs --------------------------------------------------

app.get('/api/inventory', authMiddleware, (req, res) => {
  res.json(inventory)
})

app.post('/api/inventory', authMiddleware, requireAdmin, (req, res) => {
  const item = req.body
  if (!item?.tagId) {
    return res.status(400).json({ message: 'tagId is required' })
  }
  if (inventory.some((i) => i.tagId === item.tagId)) {
    return res.status(409).json({ message: 'Tag already exists' })
  }
  const newItem = {
    tagId: item.tagId,
    name: item.name || 'Unnamed item',
    category: item.category || 'Uncategorized',
    quantity: Number(item.quantity ?? 0),
    location: item.location || 'Unassigned',
    status: item.status || 'In stock',
  }
  inventory.push(newItem)
  res.status(201).json(newItem)
})

app.put('/api/inventory/:tagId', authMiddleware, requireAdmin, (req, res) => {
  const { tagId } = req.params
  const idx = inventory.findIndex((i) => i.tagId === tagId)
  if (idx === -1) return res.status(404).json({ message: 'Not found' })
  inventory[idx] = { ...inventory[idx], ...req.body }
  res.json(inventory[idx])
})

app.delete('/api/inventory/:tagId', authMiddleware, requireAdmin, (req, res) => {
  const { tagId } = req.params
  const idx = inventory.findIndex((i) => i.tagId === tagId)
  if (idx === -1) return res.status(404).json({ message: 'Not found' })
  const [removed] = inventory.splice(idx, 1)
  res.json(removed)
})

// --- Alerts & logs ---------------------------------------------------

app.get('/api/alerts', authMiddleware, (req, res) => {
  res.json(alerts)
})

app.get('/api/logs', authMiddleware, (req, res) => {
  res.json(movementLogs)
})

// --- Branding (customisation) -------------------------------------------

app.get('/api/branding', (req, res) => {
  res.json(branding)
})

app.put('/api/branding', authMiddleware, requireSuperAdmin, (req, res) => {
  const body = req.body || {}
  branding = {
    appName: body.appName || branding.appName,
    shortName: body.shortName || branding.shortName,
    logoUrl: body.logoUrl ?? branding.logoUrl,
    primaryColor: body.primaryColor || branding.primaryColor,
    customerTitle: body.customerTitle || branding.customerTitle,
    customerSubtitle: body.customerSubtitle || branding.customerSubtitle,
  }
  res.json(branding)
})

// --- Warehouses & parcels -----------------------------------------------

// All known warehouses (for dropdowns etc.)
app.get('/api/warehouses', authMiddleware, (req, res) => {
  res.json(warehouses)
})

// Helper to filter parcels by the calling user's scope
function visibleParcelsForUser(userPayload) {
  const user = users.find((u) => u.id === userPayload.sub)
  if (!user) return []
  if (user.role === 'super-admin') return parcels
  if (user.role === 'admin' || user.role === 'staff') {
    return parcels.filter(
      (p) =>
        p.originWarehouseId === user.warehouseId ||
        p.currentWarehouseId === user.warehouseId ||
        p.destinationWarehouseId === user.warehouseId,
    )
  }
  return []
}

// Full parcel list (role-limited)
app.get('/api/parcels', authMiddleware, (req, res) => {
  const list = visibleParcelsForUser(req.user)
  res.json(list)
})

// Admin view of a single parcel by tracking ID
app.get('/api/parcels/:trackingId', authMiddleware, (req, res) => {
  const { trackingId } = req.params
  const parcel = parcels.find((p) => p.trackingId === trackingId)
  if (!parcel) return res.status(404).json({ message: 'Parcel not found' })

  const visible = visibleParcelsForUser(req.user)
  if (!visible.some((p) => p.trackingId === trackingId)) {
    return res.status(403).json({ message: 'Not allowed to view this parcel' })
  }
  res.json(parcel)
})

// Public customer tracking – no auth, read-only, limited fields
app.get('/api/public/parcels/:trackingId', (req, res) => {
  const { trackingId } = req.params
  const parcel = parcels.find((p) => p.trackingId === trackingId)
  if (!parcel) return res.status(404).json({ message: 'Parcel not found' })

  const origin = warehouses.find((w) => w.id === parcel.originWarehouseId)
  const current = warehouses.find((w) => w.id === parcel.currentWarehouseId)
  const destination = warehouses.find((w) => w.id === parcel.destinationWarehouseId)

  res.json({
    trackingId: parcel.trackingId,
    itemName: parcel.itemName,
    itemCategory: parcel.itemCategory,
    status: parcel.status,
    originWarehouse: origin?.name ?? null,
    currentWarehouse: current?.name ?? null,
    destinationWarehouse: destination?.name ?? null,
    createdAt: parcel.createdAt,
    sentAt: parcel.sentAt,
    checkpoints: parcel.checkpoints.map((cp) => {
      const wh = warehouses.find((w) => w.id === cp.warehouseId)
      return {
        id: cp.id,
        warehouse: wh?.name ?? cp.warehouseId,
        readerLocation: cp.readerLocation,
        timestamp: cp.timestamp,
        breakingPoint: !!cp.breakingPoint,
        note: cp.note,
      }
    }),
  })
})

// Create or update a parcel (admin/super-admin only)
app.post('/api/parcels', authMiddleware, requireAdmin, (req, res) => {
  const body = req.body || {}
  if (!body.trackingId || !body.tagId) {
    return res
      .status(400)
      .json({ message: 'trackingId and tagId are required for a parcel' })
  }

  const now = new Date().toISOString()
  const existing = parcels.find((p) => p.trackingId === body.trackingId)
  if (existing) {
    Object.assign(existing, {
      itemName: body.itemName ?? existing.itemName,
      itemCategory: body.itemCategory ?? existing.itemCategory,
      destinationWarehouseId:
        body.destinationWarehouseId ?? existing.destinationWarehouseId,
    })
    return res.json(existing)
  }

  const originId = body.originWarehouseId || users.find((u) => u.id === req.user.sub)?.warehouseId
  const destinationId = body.destinationWarehouseId || originId

  const created = {
    id: `p-${Date.now()}`,
    trackingId: body.trackingId,
    tagId: body.tagId,
    itemName: body.itemName || 'Parcel',
    itemCategory: body.itemCategory || 'Uncategorized',
    originWarehouseId: originId,
    currentWarehouseId: originId,
    destinationWarehouseId: destinationId,
    status: 'Ready for dispatch',
    createdAt: now,
    sentAt: null,
    checkpoints: [],
  }
  parcels.push(created)
  res.status(201).json(created)
})

// Forward a parcel to the next warehouse – only current warehouse admin or super admin
app.post(
  '/api/parcels/:trackingId/forward',
  authMiddleware,
  (req, res, next) => {
    // reuse token but perform a more granular check inside handler
    next()
  },
  (req, res) => {
    const { trackingId } = req.params
    const { toWarehouseId, note, breakingPoint } = req.body || {}

    const parcel = parcels.find((p) => p.trackingId === trackingId)
    if (!parcel) return res.status(404).json({ message: 'Parcel not found' })

    const user = users.find((u) => u.id === req.user.sub)
    if (!user) return res.status(401).json({ message: 'Unknown user' })

    if (
      user.role !== 'super-admin' &&
      !(user.role === 'admin' && user.warehouseId === parcel.currentWarehouseId)
    ) {
      return res
        .status(403)
        .json({ message: 'Only the current warehouse admin can forward this parcel' })
    }

    const targetWarehouseId = toWarehouseId || parcel.destinationWarehouseId
    const targetWarehouse = warehouses.find((w) => w.id === targetWarehouseId)
    if (!targetWarehouse) {
      return res.status(400).json({ message: 'Invalid destination warehouse' })
    }

    const now = new Date().toISOString()
    parcel.currentWarehouseId = targetWarehouseId
    parcel.status =
      targetWarehouseId === parcel.destinationWarehouseId
        ? 'Arrived at destination'
        : 'In transit'
    if (!parcel.sentAt) {
      parcel.sentAt = now
    }

    const cp = {
      id: `cp-${Date.now()}`,
      warehouseId: targetWarehouseId,
      readerLocation: note ? 'Admin forward' : 'RFID reader',
      timestamp: now,
      note: note || `Forwarded to ${targetWarehouse.name}`,
      breakingPoint: !!breakingPoint,
    }
    parcel.checkpoints.push(cp)

    res.json(parcel)
  },
)

// --- Reports ---------------------------------------------------------

app.get('/api/reports/summary', authMiddleware, (req, res) => {
  const totalItems = inventory.length
  const lowStock = inventory.filter((i) => i.status === 'Low').length
  const outOfStock = inventory.filter((i) => i.status === 'Out').length

  const now = new Date()
  const dailyMovements = Array.from({ length: 7 }).map((_, i) => {
    const date = new Date(now.getTime() - (6 - i) * 24 * 3600 * 1000)
    const label = date.toISOString().slice(0, 10)
    // mock numbers
    return {
      date: label,
      in: Math.floor(Math.random() * 40),
      out: Math.floor(Math.random() * 35),
    }
  })

  const mostMoved = inventory.slice(0, 5).map((item) => ({
    tagId: item.tagId,
    name: item.name,
    moves: Math.floor(Math.random() * 120),
  }))

  res.json({
    totalItems,
    lowStock,
    outOfStock,
    dailyMovements,
    mostMoved,
  })
})

// --- Export as CSV (very simple) ------------------------------------

app.get('/api/reports/inventory.csv', authMiddleware, (req, res) => {
  const header = 'tagId,name,category,quantity,location,status'
  const rows = inventory.map((i) =>
    [i.tagId, i.name, i.category, i.quantity, i.location, i.status]
      .map((v) => `"${String(v).replace(/"/g, '""')}"`)
      .join(','),
  )
  const csv = [header, ...rows].join('\n')
  res.header('Content-Type', 'text/csv')
  res.attachment('inventory-report.csv')
  res.send(csv)
})

// --- RFID WebSocket simulation --------------------------------------

let lastEmittedTag = null

function emitMockRfidEvent() {
  if (inventory.length === 0) return
  const item = inventory[Math.floor(Math.random() * inventory.length)]
  const tagId = item.tagId
  const readerLocations = ['Gate A', 'Gate B', 'Loading Dock', 'Zone 1', 'Zone 3']
  const readerLocation =
    readerLocations[Math.floor(Math.random() * readerLocations.length)]

  const now = new Date()
  const event = {
    tagId,
    readerLocation,
    timestamp: now.toISOString(),
  }

  lastEmittedTag = event
  movementLogs.unshift({
    ...event,
    direction: Math.random() > 0.5 ? 'IN' : 'OUT',
  })

  // Also enrich any matching parcel with a checkpoint so you can
  // demonstrate RFID-driven movement history.
  const parcel = parcels.find((p) => p.tagId === tagId)
  if (parcel) {
    const maybeWarehouse =
      warehouses[Math.floor(Math.random() * warehouses.length)] ||
      warehouses.find((w) => w.id === parcel.currentWarehouseId)

    const checkpoint = {
      id: `cp-${Date.now()}`,
      warehouseId: maybeWarehouse?.id ?? parcel.currentWarehouseId,
      readerLocation,
      timestamp: event.timestamp,
      note: 'Automatic RFID scan',
      // Randomly mark some scans as breaking points to represent delays/issues
      breakingPoint: Math.random() < 0.1,
    }
    parcel.checkpoints.push(checkpoint)
    parcel.currentWarehouseId = checkpoint.warehouseId
    if (!parcel.sentAt) {
      parcel.sentAt = event.timestamp
      parcel.status = 'In transit'
    }
  }

  io.emit('rfid-scan', event)
}

io.on('connection', (socket) => {
  if (lastEmittedTag) {
    socket.emit('rfid-scan', lastEmittedTag)
  }
})

setInterval(emitMockRfidEvent, 5000)

// --- Dashboard helper API -------------------------------------------

app.get('/api/dashboard/summary', authMiddleware, (req, res) => {
  const totalItems = inventory.reduce((acc, item) => acc + (item.quantity || 0), 0)
  const itemsInToday = Math.floor(Math.random() * 60)
  const itemsOutToday = Math.floor(Math.random() * 55)
  const lowStockItems = inventory.filter((i) => i.status === 'Low')

  res.json({
    totalItems,
    itemsInToday,
    itemsOutToday,
    lowStockCount: lowStockItems.length,
    lastScanned: lastEmittedTag,
    liveStatus: 'connected',
  })
})

// --------------------------------------------------------------------

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Mock RFID backend running at http://localhost:${PORT}`)
  console.log(`Also accessible on your network at http://<your-local-ip>:${PORT}`)
})

