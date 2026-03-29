import React, { useState } from 'react'
import type { MenuItem } from '../../types'
import { useMenuItems, useCreateMenuItem, useUpdateMenuItem } from '../../hooks/queries'
import { PageHeader } from '../../components/layout/PageHeader'
import { Button } from '../../components/ui/Button'
import { Input, Select, Textarea } from '../../components/ui/Input'
import { Badge } from '../../components/ui/Badge'
import { Modal } from '../../components/ui/Modal'
import { Table, Tr, Td } from '../../components/ui/Table'
import { EmptyState } from '../../components/ui/EmptyState'
import { ErrorMsg } from '../../components/ui/ErrorMsg'
import { Spinner } from '../../components/ui/Spinner'

const CATEGORIES = ['Rice', 'Curry', 'Fish', 'Dal', 'Bread', 'Street', 'Beverages', 'Desserts', 'Others']
const fmt = (n: string | number) => `৳ ${Number(n).toFixed(2)}`
type ModalState = 'create' | MenuItem | null

export default function MasterMenu() {
  const { data: items, isLoading, error } = useMenuItems()
  const createItem = useCreateMenuItem()
  const updateItem = useUpdateMenuItem()

  const [modal, setModal] = useState<ModalState>(null)
  const [name, setName] = useState('')
  const [desc, setDesc] = useState('')
  const [price, setPrice]= useState('')
  const [cat, setCat] = useState('')
  const [isActive, setIsActive] = useState(true)
  const [formErr, setFormErr] = useState('')

  function openCreate() {
    setName('');
    setDesc('');
    setPrice('');
    setCat('');
    setIsActive(true);
    setFormErr('');
    setModal('create')
  }
  function openEdit(item: MenuItem) {
    setName(item.name);
    setDesc(item.description ?? '');
    setPrice(String(item.base_price));
    setCat(item.category ?? '');
    setIsActive(item.is_active);
    setFormErr('');
    setModal(item);
  }

  async function handleSubmit() {
    if (!name.trim()) {
      setFormErr('Name is required');
      return
    }
    if (!price || isNaN(Number(price)) || Number(price) < 0) {
      setFormErr('Enter a valid price');
      return
    }
    setFormErr('');
    const payload = { name: name.trim(), description: desc.trim() || null, base_price: Number(price), category: cat || null }
    try {
      if (modal === 'create') {
        await createItem.mutateAsync(payload)
      } else if (modal) {
        await updateItem.mutateAsync({ id: (modal as MenuItem).id, data: { ...payload, is_active: isActive } })
      }
      setModal(null)
    } catch (e) { setFormErr((e as Error).message) }
  }

  const saving = createItem.isPending || updateItem.isPending

  const grouped = (items ?? []).reduce<Record<string, MenuItem[]>>((acc, item) => {
    const c = item.category ?? 'Others'
    acc[c] = acc[c] ?? []
    acc[c].push(item)
    return acc
  }, {})

  return (
    <div className="p-3 sm:p-6 max-w-5xl mx-auto">
      <PageHeader title="Master Menu" subtitle="HQ catalogue — all menu items" action={<Button onClick={openCreate}>New Item</Button>} />

      {isLoading && <div className="flex justify-center py-16"><Spinner size="lg" /></div>}
      {error && <ErrorMsg message={error.message} />}
      {!isLoading && !error && (items ?? []).length === 0 && <EmptyState title="No menu items yet" subtitle="Add your first item above" />}

      {!isLoading && !error && Object.entries(grouped).map(([c, rows]) => (
        <div key={c} className="mb-6">
          <p className="mb-2 px-1 text-xs font-bold uppercase tracking-widest text-stone-400">{c}</p>
          <Table headers={['Name', 'Description', 'Base Price', 'Status', '']}>
            {rows.map((item) => (
              <Tr key={item.id}>
                <Td className="font-medium text-stone-900">{item.name}</Td>
                <Td className="max-w-xs truncate text-stone-500">{item.description ?? '—'}</Td>
                <Td className="font-mono text-stone-700">{fmt(item.base_price)}</Td>
                <Td><Badge color={item.is_active ? 'green' : 'gray'}>{item.is_active ? 'Active' : 'Inactive'}</Badge></Td>
                <Td className="text-right"><Button variant="secondary" size="sm" onClick={() => openEdit(item)}>Edit</Button></Td>
              </Tr>
            ))}
          </Table>
        </div>
      ))}

      <Modal open={!!modal} onClose={() => setModal(null)} title={modal === 'create' ? 'New Menu Item' : 'Edit Menu Item'}>
        <div className="space-y-4">
          <Input label="Item Name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Kacchi Biryani" />
          <Textarea label="Description" rows={2} value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="Short description" />
          <div className="grid grid-cols-2 gap-3">
            <Input label="Base Price (৳)" type="number" min="0" step="0.01" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="0.00" />
            <Select label="Category" value={cat} onChange={(e) => setCat(e.target.value)}>
              <option value="">— Select —</option>
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </Select>
          </div>
          {modal !== 'create' && (
            <label className="flex cursor-pointer items-center gap-2 text-sm text-stone-700">
              <input type="checkbox" checked={isActive} onChange={(e) => setIsActive(e.target.checked)} className="rounded" />
              Active
            </label>
          )}
          {formErr && <ErrorMsg message={formErr} />}
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setModal(null)}>Cancel</Button>
            <Button loading={saving} onClick={handleSubmit}>{modal === 'create' ? 'Create' : 'Save'}</Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
