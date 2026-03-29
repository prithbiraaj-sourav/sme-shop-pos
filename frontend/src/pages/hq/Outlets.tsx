import React, { useState } from 'react'
import type { Outlet } from '../../types'
import { useOutlets, useCreateOutlet, useUpdateOutlet } from '../../hooks/queries'
import { PageHeader } from '../../components/layout/PageHeader'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { Badge } from '../../components/ui/Badge'
import { Modal } from '../../components/ui/Modal'
import { Table, Tr, Td } from '../../components/ui/Table'
import { EmptyState } from '../../components/ui/EmptyState'
import { ErrorMsg } from '../../components/ui/ErrorMsg'
import { Spinner } from '../../components/ui/Spinner'

type ModalState = 'create' | Outlet | null

export default function HQOutlets() {
  const { data: outlets, isLoading, error } = useOutlets()
  const createOutlet = useCreateOutlet()
  const updateOutlet = useUpdateOutlet()

  const [modal, setModal] = useState<ModalState>(null);
  const [name, setName] = useState('');
  const [location, setLocation] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [formErr, setFormErr]   = useState('');

  function openCreate() {
    setName('');
    setLocation('');
    setIsActive(true);
    setFormErr('');
    setModal('create');
  }
  function openEdit(o: Outlet) {
    setName(o.name); setLocation(o.location ?? ''); setIsActive(o.is_active); setFormErr(''); setModal(o)
  }

  async function handleSubmit() {
    if (!name.trim()) {
      setFormErr('Name is required');
      return;
    }
    setFormErr('');
    try {
      if (modal === 'create') {
        await createOutlet.mutateAsync({ name: name.trim(), location: location.trim() || null })
      } else if (modal) {
        await updateOutlet.mutateAsync({ id: (modal as Outlet).id, data: { name: name.trim(), location: location.trim() || null, is_active: isActive } })
      }
      setModal(null)
    } catch (e) { setFormErr((e as Error).message) }
  }

  const saving = createOutlet.isPending || updateOutlet.isPending

  return (
    <div className="p-3 sm:p-6 max-w-4xl mx-auto">
      <PageHeader title="Outlets" subtitle="Manage physical F&B locations" action={<Button onClick={openCreate}>New Outlet</Button>} />

      {isLoading && <div className="flex justify-center py-16"><Spinner size="lg" /></div>}
      {error && <ErrorMsg message={error.message} />}

      {!isLoading && !error && (
        <Table headers={['Name', 'Location', 'Status', '']}>
          {(outlets ?? []).length === 0 && (
            <tr><td colSpan={4}><EmptyState title="No outlets yet" subtitle="Create one to get started" /></td></tr>
          )}
          {(outlets ?? []).map((o) => (
            <Tr key={o.id}>
              <Td className="font-medium text-stone-900">{o.name}</Td>
              <Td className="text-stone-500">{o.location ?? '—'}</Td>
              <Td><Badge color={o.is_active ? 'green' : 'gray'}>{o.is_active ? 'Active' : 'Inactive'}</Badge></Td>
              <Td className="text-right"><Button variant="secondary" size="sm" onClick={() => openEdit(o)}>Edit</Button></Td>
            </Tr>
          ))}
        </Table>
      )}

      <Modal open={!!modal} onClose={() => setModal(null)} title={modal === 'create' ? 'New Outlet' : 'Edit Outlet'}>
        <div className="space-y-4">
          <Input label="Outlet Name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Dhanmondi Branch" />
          <Input label="Location" value={location} onChange={(e) => setLocation(e.target.value)} placeholder="e.g. Road 27, Dhanmondi" />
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
