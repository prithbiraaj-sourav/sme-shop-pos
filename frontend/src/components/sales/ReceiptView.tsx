import React from 'react'
import type { Sale } from '../../types'
import { Button } from '../ui/Button'

interface Props {
  sale: Sale
  onNewSale: () => void
  onViewSales: () => void
}

function fmt(n: string | number) {
  return `৳ ${Number(n).toFixed(2)}`
}

export function ReceiptView({ sale, onNewSale, onViewSales }: Props) {
  return (
    <div className="mx-auto max-w-sm">
      <div className="rounded-2xl border border-stone-200 bg-white p-6 text-center shadow-sm">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100">
          <svg className="h-6 w-6 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h2 className="font-display text-lg font-bold text-stone-900">Sale Recorded</h2>
        {sale.outlet_name && (
          <p className="mt-1 text-sm font-medium text-stone-600">{sale.outlet_name}</p>
        )}
        <p className="mt-0.5 text-xs text-stone-400">Receipt generated successfully</p>

        <div className="mt-5 rounded-xl bg-stone-50 p-4 text-left">
          <p className="mb-1 text-center font-mono text-sm font-bold text-stone-700">
            {sale.receipt_number}
          </p>
          <p className="mb-3 text-center text-xs text-stone-400">
            {new Date(sale.created_at).toLocaleString()}
          </p>
          <div className="divide-y divide-stone-100">
            {sale.items.map((item) => (
              <div key={item.menu_item_id} className="flex justify-between py-1.5 text-sm">
                <span className="text-stone-700">
                  {item.item_name}
                  <span className="ml-1 text-stone-400">x{item.quantity}</span>
                </span>
                <span className="font-mono text-stone-800">{fmt(item.subtotal)}</span>
              </div>
            ))}
          </div>
          <div className="mt-3 flex justify-between border-t border-stone-200 pt-3">
            <span className="font-display font-bold text-stone-900">Total</span>
            <span className="font-display font-bold text-amber-600">{fmt(sale.total_amount)}</span>
          </div>
          {sale.notes && (
            <p className="mt-2 text-xs italic text-stone-400">Note: {sale.notes}</p>
          )}
        </div>

        <div className="mt-4 flex gap-2">
          <Button variant="secondary" className="flex-1" onClick={onNewSale}>
            New Sale
          </Button>
          <Button className="flex-1" onClick={onViewSales}>
            View Sales
          </Button>
        </div>
      </div>
    </div>
  )
}
