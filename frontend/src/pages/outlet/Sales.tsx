import React, { useState } from 'react'
import { useParams } from 'react-router-dom'
import type { Sale } from '../../types'
import { useSales } from '../../hooks/queries'
import { PageHeader } from '../../components/layout/PageHeader'
import { Button } from '../../components/ui/Button'
import { Modal } from '../../components/ui/Modal'
import { Table, Tr, Td } from '../../components/ui/Table'
import { EmptyState } from '../../components/ui/EmptyState'
import { ErrorMsg } from '../../components/ui/ErrorMsg'
import { Spinner } from '../../components/ui/Spinner'

const fmt = (n: string | number) => `৳ ${Number(n || 0).toFixed(2)}`

function ReceiptModal({ sale, onClose }: { sale: Sale; onClose: () => void }) {
  return (
    <Modal open onClose={onClose} title="Receipt" width="max-w-md">
      <div className="space-y-4">
        <div className="rounded-xl bg-stone-50 p-4 text-center">
          <p className="font-mono text-sm font-bold text-stone-700">{sale.receipt_number}</p>
          {sale.outlet_name && (
            <p className="mt-1 text-sm font-semibold text-stone-700">{sale.outlet_name}</p>
          )}
          <p className="mt-1 text-xs text-stone-400">{new Date(sale.created_at).toLocaleString()}</p>
        </div>
        <div className="divide-y divide-stone-100">
          {sale.items.map((item) => (
            <div key={item.menu_item_id} className="flex items-center justify-between py-2 text-sm">
              <span className="text-stone-700">{item.item_name}<span className="ml-1 text-stone-400">x{item.quantity}</span></span>
              <span className="font-mono text-stone-800">{fmt(item.subtotal)}</span>
            </div>
          ))}
        </div>
        <div className="flex items-center justify-between rounded-lg bg-amber-50 px-4 py-3">
          <span className="font-display font-bold text-stone-900">Total</span>
          <span className="font-display text-xl font-bold text-amber-600">{fmt(sale.total_amount)}</span>
        </div>
        {sale.notes && <p className="text-xs italic text-stone-400">Note: {sale.notes}</p>}
      </div>
    </Modal>
  )
}

export default function OutletSales() {
  const { outletId } = useParams<{ outletId: string }>()
  const { data: sales, isLoading, error } = useSales(Number(outletId))
  const [selected, setSelected] = useState<Sale | null>(null)

  return (
    <div className="p-3 sm:p-6 max-w-4xl mx-auto">
      <PageHeader title="Sales History" subtitle="All transactions at this outlet" />
      {isLoading && <div className="flex justify-center py-16"><Spinner size="lg" /></div>}
      {error && <ErrorMsg message={error.message} />}
      {!isLoading && !error && (sales ?? []).length === 0 && <EmptyState title="No sales yet" subtitle="Process a sale to see it here" />}
      {!isLoading && !error && (sales ?? []).length > 0 && (
        <Table headers={['Receipt No.', 'Items', 'Total', 'Date', '']}>
          {(sales ?? []).map((s) => (
            <Tr key={s.id} onClick={() => setSelected(s)}>
              <Td className="font-mono text-sm font-medium text-stone-700">{s.receipt_number}</Td>
              <Td className="text-stone-500">{s.items.length} item{s.items.length !== 1 ? 's' : ''}</Td>
              <Td className="font-semibold text-amber-600">{fmt(s.total_amount)}</Td>
              <Td className="text-sm text-stone-400">{new Date(s.created_at).toLocaleString()}</Td>
              <Td className="text-right"><Button variant="secondary" size="sm" onClick={(e) => { e.stopPropagation(); setSelected(s) }}>View</Button></Td>
            </Tr>
          ))}
        </Table>
      )}
      {selected && <ReceiptModal sale={selected} onClose={() => setSelected(null)} />}
    </div>
  )
}
