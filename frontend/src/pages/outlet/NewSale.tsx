import React, { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import type { OutletMenuEntry, CartItem, Sale } from '../../types'
import { useOutletMenu, useCreateSale } from '../../hooks/queries'
import { PageHeader } from '../../components/layout/PageHeader'
import { Spinner } from '../../components/ui/Spinner'
import { ErrorMsg } from '../../components/ui/ErrorMsg'
import { EmptyState } from '../../components/ui/EmptyState'
import { CategoryFilter } from '../../components/menu/CategoryFilter'
import { MenuItemCard } from '../../components/menu/MenuItemCard'
import { CartPanel } from '../../components/sales/CartPanel'
import { ReceiptView } from '../../components/sales/ReceiptView'

export default function NewSale() {
  const { outletId } = useParams<{ outletId: string }>()
  const navigate = useNavigate()
  const id = Number(outletId)

  const { data: menu, isLoading, error } = useOutletMenu(id)
  const createSale = useCreateSale(id)

  const [cart, setCart]           = useState<Record<number, number>>({})
  const [notes, setNotes]         = useState('')
  const [submitErr, setSubmitErr] = useState('')
  const [receipt, setReceipt]     = useState<Sale | null>(null)
  const [filterCat, setFilterCat] = useState('')
  // Mobile: toggle between menu view and cart view
  const [showCart, setShowCart]   = useState(false)

  const available  = (menu ?? []).filter((m) => m.is_available)
  const categories = [...new Set(available.map((m) => m.category).filter(Boolean))] as string[]
  const filtered   = available.filter((m) => !filterCat || m.category === filterCat)

  function add(item: OutletMenuEntry) {
    const cur = cart[item.menu_item_id] ?? 0
    if (cur >= item.stock) return
    setCart((c) => ({ ...c, [item.menu_item_id]: cur + 1 }))
  }

  function increase(menuItemId: number) {
    const item = available.find((m) => m.menu_item_id === menuItemId)
    if (!item) return
    setCart((c) => {
      const cur = c[menuItemId] ?? 0
      if (cur >= item.stock) return c
      return { ...c, [menuItemId]: cur + 1 }
    })
  }

  function decrease(menuItemId: number) {
    setCart((c) => {
      const cur = c[menuItemId] ?? 0
      if (cur <= 1) { const n = { ...c }; delete n[menuItemId]; return n }
      return { ...c, [menuItemId]: cur - 1 }
    })
  }

  const cartItems: CartItem[] = Object.entries(cart)
    .map(([rawId, qty]) => {
      const entry = (menu ?? []).find((m) => m.menu_item_id === Number(rawId))
      return entry ? { ...entry, qty } : null
    })
    .filter(Boolean) as CartItem[]

  const cartCount = cartItems.reduce((s, i) => s + i.qty, 0)

  async function handleSubmit() {
    if (cartItems.length === 0) {
      setSubmitErr('Add at least one item');
      return; }
    setSubmitErr('');
    try {
      const items = cartItems.map((i) => ({ menu_item_id: i.menu_item_id, quantity: i.qty }))
      const sale = await createSale.mutateAsync({ items, notes: notes || undefined })
      setReceipt(sale)
      setCart({})
      setNotes('')
    } catch (e) { setSubmitErr((e as Error).message) }
  }

  if (receipt) {
    return (
      <div className="p-3 sm:p-6">
        <ReceiptView
          sale={receipt}
          onNewSale={() => setReceipt(null)}
          onViewSales={() => navigate(`/outlet/${id}/sales`)}
        />
      </div>
    )
  }

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className="p-3 sm:p-6 pb-0 sm:pb-0">
        <PageHeader title="New Sale" subtitle="Select items and process transaction" />
      </div>

      {isLoading && <div className="flex justify-center py-16"><Spinner size="lg" /></div>}
      {error && <div className="px-3 sm:px-6"><ErrorMsg message={error.message} /></div>}

      {!isLoading && !error && (
        <>
          {/* Mobile tab bar */}
          <div className="flex border-b border-stone-200 bg-white lg:hidden px-3 gap-1 mt-3">
            <button
              onClick={() => setShowCart(false)}
              className={`flex-1 py-2.5 text-sm font-medium rounded-t-lg transition ${!showCart ? 'bg-stone-100 text-stone-900' : 'text-stone-500'}`}
            >
              Menu
            </button>
            <button
              onClick={() => setShowCart(true)}
              className={`flex-1 py-2.5 text-sm font-medium rounded-t-lg transition relative ${showCart ? 'bg-stone-100 text-stone-900' : 'text-stone-500'}`}
            >
              Cart
              {cartCount > 0 && (
                <span className="ml-1.5 inline-flex items-center justify-center h-5 w-5 rounded-full bg-black text-white text-xs font-bold">
                  {cartCount}
                </span>
              )}
            </button>
          </div>

          {/* Desktop: side by side. Mobile: tabs */}
          <div className="flex flex-1 min-h-0 overflow-hidden">
            {/* Menu panel */}
            <div className={`flex flex-col flex-1 min-h-0 min-w-0 p-3 sm:p-6 ${showCart ? 'hidden lg:flex' : 'flex'}`}>
              {categories.length > 0 && (
                <div className="mb-3 flex-none">
                  <CategoryFilter categories={categories} selected={filterCat} onChange={setFilterCat} />
                </div>
              )}
              {filtered.length === 0 ? (
                <EmptyState title="No items available" subtitle="All items are out of stock or unavailable" />
              ) : (
                <div className="flex-1 overflow-y-auto">
                  <div className="grid grid-cols-2 gap-2 sm:gap-3 sm:grid-cols-3 xl:grid-cols-4 pb-4">
                    {filtered.map((item) => (
                      <MenuItemCard
                        key={item.menu_item_id}
                        item={item}
                        qty={cart[item.menu_item_id] ?? 0}
                        onAdd={() => add(item)}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Cart panel */}
            <div className={`
              flex-none w-full lg:w-80 border-t lg:border-t-0 lg:border-l border-stone-200
              ${showCart ? 'flex' : 'hidden lg:flex'}
            `}>
              <CartPanel
                cart={cartItems}
                notes={notes}
                onNotesChange={setNotes}
                onIncrease={increase}
                onDecrease={decrease}
                onSubmit={handleSubmit}
                submitting={createSale.isPending}
                error={submitErr}
              />
            </div>
          </div>
        </>
      )}
    </div>
  )
}
