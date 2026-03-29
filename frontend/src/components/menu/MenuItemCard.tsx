import React from 'react'
import type { OutletMenuEntry } from '../../types'

interface Props {
  item: OutletMenuEntry
  qty: number
  onAdd: () => void
}

function fmt(n: string | number) {
  return `৳ ${Number(n).toFixed(2)}`
}

export function MenuItemCard({ item, qty, onAdd }: Props) {
  const lowStock = item.stock > 0 && item.stock < 10
  const outOfStock = item.stock === 0

  return (
    <button
      onClick={onAdd}
      disabled={outOfStock}
      className={`
        relative w-full rounded-xl border p-3 text-left transition
        ${outOfStock ? 'cursor-not-allowed border-stone-100 bg-stone-50 opacity-60' : 'border-stone-200 bg-white hover:border-amber-300 hover:shadow-sm active:scale-95'}
        ${qty > 0 ? 'border-amber-400 ring-1 ring-amber-300' : ''}
      `}
    >
      <p className="text-sm font-semibold leading-snug text-stone-900">{item.name}</p>
      <p className="mt-1 font-mono text-sm font-bold text-amber-600">
        {fmt(item.effective_price)}
      </p>
      <div className="mt-2 flex items-center justify-between">
        <span className={`text-xs ${lowStock ? 'text-red-500' : 'text-stone-400'}`}>
          {outOfStock ? 'Out of stock' : `${item.stock} left`}
        </span>
        {qty > 0 && (
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-black text-xs font-bold text-white">
            {qty}
          </span>
        )}
      </div>
    </button>
  )
}
