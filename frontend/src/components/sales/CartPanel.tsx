import React from 'react'
import type { CartItem } from '../../types'
import { Button } from '../ui/Button'
import { Input } from '../ui/Input'
import { ErrorMsg } from '../ui/ErrorMsg'

interface Props {
  cart: CartItem[]
  notes: string
  onNotesChange: (v: string) => void
  onIncrease: (id: number) => void
  onDecrease: (id: number) => void
  onSubmit: () => void
  submitting: boolean
  error: string
}

function fmt(n: string | number) {
  return `৳ ${Number(n).toFixed(2)}`
}

export function CartPanel({
  cart, notes, onNotesChange,
  onIncrease, onDecrease,
  onSubmit, submitting, error,
}: Props) {
  const total = cart.reduce((s, i) => s + i.qty * parseFloat(i.effective_price), 0)
  const itemCount = cart.reduce((s, i) => s + i.qty, 0)

  return (
    <div className="flex w-full flex-col bg-white p-4">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="font-display font-bold text-stone-900">Order</h2>
        {itemCount > 0 && (
          <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-bold text-amber-700">
            {itemCount} item{itemCount !== 1 ? 's' : ''}
          </span>
        )}
      </div>

      {cart.length === 0 ? (
        <div className="flex flex-1 items-center justify-center py-10 text-center">
          <p className="text-sm text-stone-400">Tap an item to add it</p>
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto space-y-1.5 mb-4">
          {cart.map((item) => (
            <div key={item.menu_item_id} className="flex items-center gap-2 rounded-lg bg-stone-50 px-3 py-2">
              <div className="flex-1 min-w-0">
                <p className="truncate text-sm font-medium text-stone-800">{item.name}</p>
                <p className="font-mono text-xs text-stone-500">{fmt(item.effective_price)}</p>
              </div>
              <div className="flex items-center gap-1 flex-none">
                <button
                  onClick={() => onDecrease(item.menu_item_id)}
                  className="flex h-6 w-6 items-center justify-center rounded-full bg-stone-200 text-sm font-bold text-stone-600 hover:bg-stone-300 transition"
                >
                  −
                </button>
                <span className="w-5 text-center text-sm font-bold text-stone-800">{item.qty}</span>
                <button
                  onClick={() => onIncrease(item.menu_item_id)}
                  disabled={item.qty >= item.stock}
                  className="flex h-6 w-6 items-center justify-center rounded-full bg-amber-100 text-sm font-bold text-amber-700 hover:bg-amber-200 transition disabled:opacity-40"
                >
                  +
                </button>
              </div>
              <p className="flex-none w-14 text-right font-mono text-sm font-semibold text-stone-800">
                {fmt(item.qty * parseFloat(item.effective_price))}
              </p>
            </div>
          ))}
        </div>
      )}

      <div className="mt-auto border-t border-stone-100 pt-4 space-y-3">
        <Input
          label="Notes (optional)"
          placeholder="e.g. less spicy"
          value={notes}
          onChange={(e) => onNotesChange(e.target.value)}
        />

        <div className="flex items-center justify-between">
          <span className="font-display font-bold text-stone-900">Total</span>
          <span className="font-display text-xl font-bold text-amber-600">{fmt(total)}</span>
        </div>

        {error && <ErrorMsg message={error} />}

        <Button
          className="w-full py-3 rounded bg-black text-white"
          onClick={onSubmit}
          loading={submitting}
          disabled={cart.length === 0}
        >
          Process Sale
        </Button>
      </div>
    </div>
  )
}
