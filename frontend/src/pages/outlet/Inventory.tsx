import React, { useState } from 'react'
import { useParams } from 'react-router-dom'
import type { InventoryItem } from '../../types'
import { useInventory, useSetStock } from '../../hooks/queries'
import { PageHeader } from '../../components/layout/PageHeader'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { Badge } from '../../components/ui/Badge'
import { Modal } from '../../components/ui/Modal'
import { Table, Tr, Td } from '../../components/ui/Table'
import { EmptyState } from '../../components/ui/EmptyState'
import { ErrorMsg } from '../../components/ui/ErrorMsg'
import { Spinner } from '../../components/ui/Spinner'

export default function OutletInventory() {
  const { outletId } = useParams<{ outletId: string }>()
  const id = Number(outletId)
  const { data: inventory, isLoading, error } = useInventory(id)
  const setStock = useSetStock(id)

  const [editing, setEditing] = useState<InventoryItem | null>(null)
  const [qty, setQty] = useState('')
  const [formErr, setFormErr] = useState('')

  function openEdit(item: InventoryItem) { setEditing(item); setQty(String(item.quantity)); setFormErr('') }

  async function handleSave() {
    if (qty === '' || isNaN(Number(qty)) || Number(qty) < 0) {
      setFormErr('Enter a valid quantity (0 or more)');
      return;
    }
    setFormErr('');
    try {
      await setStock.mutateAsync({ menu_item_id: editing!.menu_item_id, quantity: Number(qty) })
      setEditing(null)
    } catch (e) { setFormErr((e as Error).message) }
  }

  return (
    <div className="p-3 sm:p-6 max-w-4xl mx-auto">
      <PageHeader title="Inventory" subtitle="Stock levels for this outlet" />
      {isLoading && <div className="flex justify-center py-16"><Spinner size="lg" /></div>}
      {error && <ErrorMsg message={error.message} />}
      {!isLoading && !error && (inventory ?? []).length === 0 && <EmptyState title="No inventory tracked" subtitle="Assign menu items to this outlet first" />}
      {!isLoading && !error && (inventory ?? []).length > 0 && (
        <Table headers={['Item', 'Category', 'Stock', 'Last Updated', '']}>
          {(inventory ?? []).map((item) => (
            <Tr key={item.id}>
              <Td className="font-medium text-stone-900">{item.item_name}</Td>
              <Td className="text-stone-500">{item.category ?? '—'}</Td>
              <Td>
                {item.quantity === 0 ? <Badge color="red">Out of stock</Badge>
                  : item.quantity < 10 ? <Badge color="red">{item.quantity} — Low</Badge>
                  : item.quantity < 30 ? <Badge color="amber">{item.quantity} — Medium</Badge>
                  : <Badge color="green">{item.quantity} — Good</Badge>}
              </Td>
              <Td className="text-xs text-stone-400">{new Date(item.updated_at).toLocaleString()}</Td>
              <Td className="text-right"><Button variant="secondary" size="sm" onClick={() => openEdit(item)}>Adjust</Button></Td>
            </Tr>
          ))}
        </Table>
      )}
      <Modal open={!!editing} onClose={() => setEditing(null)} title="Adjust Stock">
        {editing && (
          <div className="space-y-4">
            <p className="text-sm text-stone-600">Updating stock for <span className="font-semibold text-stone-900">{editing.item_name}</span>. Current: <span className="font-mono font-bold">{editing.quantity}</span></p>
            <Input label="New Quantity" type="number" min="0" value={qty} onChange={(e) => setQty(e.target.value)} autoFocus />
            {formErr && <ErrorMsg message={formErr} />}
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="secondary" onClick={() => setEditing(null)}>Cancel</Button>
              <Button loading={setStock.isPending} onClick={handleSave}>Update</Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
