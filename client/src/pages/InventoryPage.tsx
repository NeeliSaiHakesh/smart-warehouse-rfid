import { useEffect, useMemo, useState } from 'react'
import { api, type InventoryItem } from '../api'
import { GlassCard } from '../components/GlassCard'

interface InventoryFormProps {
  initial?: Partial<InventoryItem>
  onSave: (item: InventoryItem) => void
  onCancel: () => void
  isAdmin: boolean
}

function InventoryForm({ initial, onSave, onCancel, isAdmin }: InventoryFormProps) {
  const [form, setForm] = useState<InventoryItem>({
    tagId: initial?.tagId ?? '',
    name: initial?.name ?? '',
    category: initial?.category ?? '',
    quantity: initial?.quantity ?? 0,
    location: initial?.location ?? '',
    status: (initial?.status as InventoryItem['status']) ?? 'In stock',
  })
  const [saving, setSaving] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!isAdmin) return
    setSaving(true)
    try {
      onSave(form)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-900/25 backdrop-blur-sm px-4">
      <GlassCard className="max-w-lg w-full px-5 py-4">
        <h2 className="text-sm font-semibold text-slate-900 mb-3">
          {initial ? 'Edit item' : 'Add item'}
        </h2>
        <form onSubmit={handleSubmit} className="space-y-3 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] text-slate-600 mb-1">
                RFID Tag ID
              </label>
              <input
                className="w-full rounded-xl border border-white/60 bg-white/70 px-3 py-2 text-xs text-slate-800 outline-none focus:ring-2 focus:ring-sky-300"
                value={form.tagId}
                disabled={!!initial}
                onChange={(e) =>
                  setForm((f) => ({ ...f, tagId: e.target.value.toUpperCase() }))
                }
                required
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-600 mb-1">
                Product name
              </label>
              <input
                className="w-full rounded-xl border border-white/60 bg-white/70 px-3 py-2 text-xs text-slate-800 outline-none focus:ring-2 focus:ring-sky-300"
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                required
              />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] text-slate-600 mb-1">
                Category
              </label>
              <input
                className="w-full rounded-xl border border-white/60 bg-white/70 px-3 py-2 text-xs text-slate-800 outline-none focus:ring-2 focus:ring-sky-300"
                value={form.category}
                onChange={(e) =>
                  setForm((f) => ({ ...f, category: e.target.value }))
                }
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-600 mb-1">
                Quantity
              </label>
              <input
                type="number"
                min={0}
                className="w-full rounded-xl border border-white/60 bg-white/70 px-3 py-2 text-xs text-slate-800 outline-none focus:ring-2 focus:ring-sky-300"
                value={form.quantity}
                onChange={(e) =>
                  setForm((f) => ({ ...f, quantity: Number(e.target.value) }))
                }
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-600 mb-1">
                Status
              </label>
              <select
                className="w-full rounded-xl border border-white/60 bg-white/70 px-3 py-2 text-xs text-slate-800 outline-none focus:ring-2 focus:ring-sky-300"
                value={form.status}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    status: e.target.value as InventoryItem['status'],
                  }))
                }
              >
                <option>In stock</option>
                <option>Low</option>
                <option>Out</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-[11px] text-slate-600 mb-1">
              Location (Rack / Zone)
            </label>
            <input
              className="w-full rounded-xl border border-white/60 bg-white/70 px-3 py-2 text-xs text-slate-800 outline-none focus:ring-2 focus:ring-sky-300"
              value={form.location}
              onChange={(e) =>
                setForm((f) => ({
                  ...f,
                  location: e.target.value,
                }))
              }
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onCancel}
              className="btn-ghost text-[11px] px-3 py-1.5"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="btn-primary text-[11px] px-4 py-1.5 disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {saving ? 'Saving…' : 'Save'}
            </button>
          </div>
        </form>
      </GlassCard>
    </div>
  )
}

export function InventoryPage({
  role,
}: {
  role: 'admin' | 'staff' | 'super-admin'
}) {
  const [items, setItems] = useState<InventoryItem[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [locationFilter, setLocationFilter] = useState('all')
  const [formState, setFormState] = useState<{
    mode: 'add' | 'edit'
    item?: InventoryItem
  } | null>(null)

  const isAdmin = role === 'admin' || role === 'super-admin'

  useEffect(() => {
    let active = true
    async function load() {
      try {
        const res = await api.get<InventoryItem[]>('/inventory')
        if (active) setItems(res.data)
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

  const categories = useMemo(
    () => Array.from(new Set(items.map((i) => i.category))).filter(Boolean),
    [items],
  )
  const locations = useMemo(
    () => Array.from(new Set(items.map((i) => i.location))).filter(Boolean),
    [items],
  )

  const filteredItems = items.filter((item) => {
    const q = search.trim().toLowerCase()
    const matchesQuery =
      !q ||
      item.tagId.toLowerCase().includes(q) ||
      item.name.toLowerCase().includes(q)
    const matchesCategory =
      categoryFilter === 'all' || item.category === categoryFilter
    const matchesLocation =
      locationFilter === 'all' || item.location === locationFilter
    return matchesQuery && matchesCategory && matchesLocation
  })

  async function handleSave(item: InventoryItem) {
    try {
      if (formState?.mode === 'edit') {
        const res = await api.put<InventoryItem>(
          `/inventory/${item.tagId}`,
          item,
        )
        setItems((prev) =>
          prev.map((p) => (p.tagId === item.tagId ? res.data : p)),
        )
      } else {
        const res = await api.post<InventoryItem>('/inventory', item)
        setItems((prev) => [...prev, res.data])
      }
    } catch (err) {
      console.error(err)
    } finally {
      setFormState(null)
    }
  }

  async function handleDelete(tagId: string) {
    if (!isAdmin) return
    const ok = window.confirm('Delete this item from inventory?')
    if (!ok) return
    try {
      await api.delete(`/inventory/${tagId}`)
      setItems((prev) => prev.filter((i) => i.tagId !== tagId))
    } catch (err) {
      console.error(err)
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-3">
        <div>
          <h1 className="text-xl md:text-2xl font-semibold text-slate-900">
            Inventory
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Search, filter, and maintain RFID-tagged items.
          </p>
        </div>
        {isAdmin && (
          <button
            className="btn-primary text-xs px-4 py-2"
            onClick={() => setFormState({ mode: 'add' })}
          >
            Add item
          </button>
        )}
      </div>

      <GlassCard className="px-4 py-3">
        <div className="flex flex-col md:flex-row md:items-center gap-3 mb-3 text-xs">
          <input
            className="flex-1 rounded-xl border border-white/60 bg-white/70 px-3 py-2 text-xs text-slate-800 outline-none focus:ring-2 focus:ring-sky-300"
            placeholder="Search by tag ID or product name…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <div className="flex flex-wrap gap-2">
            <select
              className="rounded-xl border border-white/60 bg-white/70 px-3 py-2 text-xs text-slate-800 outline-none focus:ring-2 focus:ring-sky-300"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              <option value="all">All categories</option>
              {categories.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
            <select
              className="rounded-xl border border-white/60 bg-white/70 px-3 py-2 text-xs text-slate-800 outline-none focus:ring-2 focus:ring-sky-300"
              value={locationFilter}
              onChange={(e) => setLocationFilter(e.target.value)}
            >
              <option value="all">All locations</option>
              {locations.map((l) => (
                <option key={l}>{l}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="overflow-auto rounded-2xl border border-white/40 bg-white/40">
          <table className="min-w-full text-xs">
            <thead className="bg-sky-50/80 text-slate-500">
              <tr>
                <th className="px-3 py-2 text-left font-medium">RFID Tag</th>
                <th className="px-3 py-2 text-left font-medium">Product</th>
                <th className="px-3 py-2 text-left font-medium">Category</th>
                <th className="px-3 py-2 text-right font-medium">Qty</th>
                <th className="px-3 py-2 text-left font-medium">
                  Location (Rack / Zone)
                </th>
                <th className="px-3 py-2 text-left font-medium">Status</th>
                {isAdmin && <th className="px-3 py-2 text-right font-medium">Actions</th>}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td
                    colSpan={isAdmin ? 7 : 6}
                    className="px-3 py-6 text-center text-slate-400"
                  >
                    Loading inventory…
                  </td>
                </tr>
              ) : filteredItems.length === 0 ? (
                <tr>
                  <td
                    colSpan={isAdmin ? 7 : 6}
                    className="px-3 py-6 text-center text-slate-400"
                  >
                    No items match this view.
                  </td>
                </tr>
              ) : (
                filteredItems.map((item) => {
                  const statusColor =
                    item.status === 'In stock'
                      ? 'bg-emerald-100 text-emerald-700 border-emerald-200'
                      : item.status === 'Low'
                      ? 'bg-amber-100 text-amber-700 border-amber-200'
                      : 'bg-rose-100 text-rose-700 border-rose-200'
                  return (
                    <tr key={item.tagId} className="border-t border-white/40">
                      <td className="px-3 py-2 font-mono text-[11px] text-slate-700">
                        {item.tagId}
                      </td>
                      <td className="px-3 py-2 text-slate-800">{item.name}</td>
                      <td className="px-3 py-2 text-slate-600">
                        {item.category || '—'}
                      </td>
                      <td className="px-3 py-2 text-right text-slate-800">
                        {item.quantity}
                      </td>
                      <td className="px-3 py-2 text-slate-600">
                        {item.location || '—'}
                      </td>
                      <td className="px-3 py-2">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] ${statusColor}`}
                        >
                          <span className="h-1.5 w-1.5 rounded-full bg-current" />
                          {item.status}
                        </span>
                      </td>
                      {isAdmin && (
                        <td className="px-3 py-2 text-right">
                          <div className="inline-flex items-center gap-1">
                            <button
                              className="btn-ghost text-[11px] px-2 py-1"
                              onClick={() =>
                                setFormState({ mode: 'edit', item })
                              }
                            >
                              Edit
                            </button>
                            <button
                              className="btn-ghost text-[11px] px-2 py-1 text-rose-600 border-rose-200/70 hover:bg-rose-50/70"
                              onClick={() => handleDelete(item.tagId)}
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </GlassCard>

      {formState && (
        <InventoryForm
          initial={formState.item}
          onCancel={() => setFormState(null)}
          onSave={handleSave}
          isAdmin={isAdmin}
        />
      )}
    </div>
  )
}

