import React, { useState } from 'react'
import { useParams } from 'react-router-dom'
import { useOutletMenu } from '../../hooks/queries'
import type { OutletMenuEntry } from '../../types'
import { PageHeader } from '../../components/layout/PageHeader'
import { Badge } from '../../components/ui/Badge'
import { Spinner } from '../../components/ui/Spinner'
import { ErrorMsg } from '../../components/ui/ErrorMsg'
import { EmptyState } from '../../components/ui/EmptyState'
import { CategoryFilter } from '../../components/menu/CategoryFilter'

const fmt = (n: string | number) => `৳ ${Number(n).toFixed(2)}`

function MenuCard({ item }: { item: OutletMenuEntry }) {
  return (
    <div className={`rounded-xl border bg-white p-4 shadow-sm transition ${!item.is_available ? 'opacity-50 border-stone-100' : 'border-stone-200'}`}>
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-stone-900 truncate">{item.name}</p>
          {item.description && <p className="mt-0.5 text-xs text-stone-400 line-clamp-2">{item.description}</p>}
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-mono font-bold text-amber-600">{fmt(item.effective_price)}</span>
            {item.price_override != null && <span className="font-mono text-xs text-stone-400 line-through">{fmt(item.base_price)}</span>}
          </div>
        </div>
        <div className="flex flex-col items-end gap-1.5 flex-none">
          {!item.is_available && <Badge color="gray">Unavailable</Badge>}
          {item.stock === 0 ? <Badge color="red">Out of stock</Badge>
            : item.stock < 10 ? <Badge color="red">{item.stock} left</Badge>
            : item.stock < 30 ? <Badge color="amber">{item.stock} left</Badge>
            : <Badge color="green">{item.stock} in stock</Badge>}
        </div>
      </div>
    </div>
  )
}

export default function OutletMenu() {
  const { outletId } = useParams<{ outletId: string }>()
  const [filterCat, setFilterCat] = useState('')
  const { data: menu, isLoading, error } = useOutletMenu(Number(outletId))

  const categories = [...new Set((menu ?? []).map((m) => m.category).filter(Boolean))] as string[]
  const filtered = (menu ?? []).filter((m) => !filterCat || m.category === filterCat)
  const grouped = filtered.reduce<Record<string, OutletMenuEntry[]>>((acc, m) => {
    const cat = m.category ?? 'Others'; acc[cat] = acc[cat] ?? []; acc[cat].push(m); return acc
  }, {})

  return (
    <div className="p-3 sm:p-6 max-w-4xl mx-auto">
      <PageHeader title="Outlet Menu" subtitle="Items assigned to this outlet by HQ" />
      {categories.length > 0 && <div className="mb-5"><CategoryFilter categories={categories} selected={filterCat} onChange={setFilterCat} /></div>}
      {isLoading && <div className="flex justify-center py-16"><Spinner size="lg" /></div>}
      {error && <ErrorMsg message={error.message} />}
      {!isLoading && !error && filtered.length === 0 && <EmptyState title="No items assigned" subtitle="HQ needs to assign menu items to this outlet" />}
      {!isLoading && !error && Object.entries(grouped).map(([cat, items]) => (
        <div key={cat} className="mb-6">
          <p className="mb-3 px-1 text-xs font-bold uppercase tracking-widest text-stone-400">{cat}</p>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">{items.map((item) => <MenuCard key={item.menu_item_id} item={item} />)}</div>
        </div>
      ))}
    </div>
  )
}
