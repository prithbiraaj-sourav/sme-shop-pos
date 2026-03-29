import React, { useState } from 'react'
import type { Assignment } from '../../types'
import { useAssignments, useOutlets, useMenuItems, useAssignItem, useUnassignItem } from '../../hooks/queries'
import { PageHeader } from '../../components/layout/PageHeader'
import { Button } from '../../components/ui/Button'
import { Input, Select } from '../../components/ui/Input'
import { Modal } from '../../components/ui/Modal'
import { Table, Tr, Td } from '../../components/ui/Table'
import { EmptyState } from '../../components/ui/EmptyState'
import { ErrorMsg } from '../../components/ui/ErrorMsg'
import { Spinner } from '../../components/ui/Spinner'

const fmt = (n: string | number) => `৳ ${Number(n).toFixed(2)}`

export default function Assignments() {
  const { data: assignments, isLoading, error } = useAssignments()
  const { data: outlets } = useOutlets()
  const { data: menuItems } = useMenuItems()
  const assignItem   = useAssignItem()
  const unassignItem = useUnassignItem()

  const [modal, setModal]     = useState(false)
  const [outletId, setOutletId] = useState('')
  const [itemId, setItemId]   = useState('')
  const [override, setOverride] = useState('')
  const [formErr, setFormErr] = useState('')
  const [filterOutlet, setFilterOutlet] = useState('')

  function openModal() {
    setOutletId('');
    setItemId('');
    setOverride('');
    setFormErr('');
    setModal(true);
  }

  async function handleAssign() {
    if (!outletId || !itemId) {
      setFormErr('Select an outlet and a menu item');
      return
    }
    setFormErr('')
    try {
      await assignItem.mutateAsync({ outlet_id: Number(outletId), menu_item_id: Number(itemId), price_override: override !== '' ? Number(override) : null })
      setModal(false)
    } catch (e) { setFormErr((e as Error).message) }
  }

  async function handleRemove(a: Assignment) {
    if (!window.confirm(`Remove "${a.item_name}" from ${a.outlet_name}?`)) return
    try { await unassignItem.mutateAsync({ outletId: a.outlet_id, itemId: a.menu_item_id }) }
    catch (e) { alert((e as Error).message) }
  }

  const filtered = (assignments ?? []).filter((a) => !filterOutlet || String(a.outlet_id) === filterOutlet)
  const grouped  = filtered.reduce<Record<string, Assignment[]>>((acc, a) => {
    const key = `${a.outlet_id}__${a.outlet_name}`
    acc[key] = acc[key] ?? []
    acc[key].push(a)
    return acc
  }, {})

  return (
    <div className="p-3 sm:p-6 max-w-5xl mx-auto">
      <PageHeader title="Assignments" subtitle="Control which items are available per outlet" action={<Button onClick={openModal}>Assign Item</Button>} />

      <div className="mb-5">
        <Select value={filterOutlet} onChange={(e) => setFilterOutlet(e.target.value)} className="w-full sm:w-48">
          <option value="">All Outlets</option>
          {(outlets ?? []).map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
        </Select>
      </div>

      {isLoading && <div className="flex justify-center py-16"><Spinner size="lg" /></div>}
      {error && <ErrorMsg message={error.message} />}
      {!isLoading && !error && filtered.length === 0 && <EmptyState title="No assignments yet" subtitle="Assign menu items to outlets to get started" />}

      {!isLoading && !error && Object.entries(grouped).map(([key, rows]) => {
        const [, outletName] = key.split('__')
        return (
          <div key={key} className="mb-6">
            <p className="mb-2 font-display font-semibold text-stone-700">{outletName}</p>
            <Table headers={['Item', 'Category', 'Base Price', 'Override', 'Effective', '']}>
              {rows.map((a) => (
                <Tr key={a.id}>
                  <Td className="font-medium text-stone-900">{a.item_name}</Td>
                  <Td className="text-stone-500">{a.category ?? '—'}</Td>
                  <Td className="font-mono text-stone-600">{fmt(a.base_price)}</Td>
                  <Td className="font-mono">{a.price_override != null ? <span className="font-semibold text-amber-600">{fmt(a.price_override)}</span> : <span className="text-stone-300">—</span>}</Td>
                  <Td className="font-mono font-semibold text-stone-800">{fmt(a.effective_price)}</Td>
                  <Td className="text-right"><Button variant="danger" size="sm" onClick={() => handleRemove(a)}>Remove</Button></Td>
                </Tr>
              ))}
            </Table>
          </div>
        )
      })}

      <Modal open={modal} onClose={() => setModal(false)} title="Assign Item to Outlet">
        <div className="space-y-4">
          <Select label="Outlet" value={outletId} onChange={(e) => setOutletId(e.target.value)}>
            <option value="">— Select outlet —</option>
            {(outlets ?? []).map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
          </Select>
          <Select label="Menu Item" value={itemId} onChange={(e) => setItemId(e.target.value)}>
            <option value="">— Select item —</option>
            {(menuItems ?? []).filter((m) => m.is_active).map((m) => (
              <option key={m.id} value={m.id}>{m.name} — {fmt(m.base_price)}</option>
            ))}
          </Select>
          <Input label="Price Override (৳) — leave blank to use base price" type="number" min="0" step="0.01" value={override} onChange={(e) => setOverride(e.target.value)} placeholder="Optional" />
          {formErr && <ErrorMsg message={formErr} />}
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setModal(false)}>Cancel</Button>
            <Button loading={assignItem.isPending} onClick={handleAssign}>Assign</Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
