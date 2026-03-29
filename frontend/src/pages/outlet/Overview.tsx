import React from 'react'
import { useParams, Link } from 'react-router-dom'
import { useOutlet, useInventory, useSales, useTopItemsOutlet } from '../../hooks/queries'
import { PageHeader } from '../../components/layout/PageHeader'
import { StatCard } from '../../components/ui/StatCard'
import { Badge } from '../../components/ui/Badge'
import { Spinner } from '../../components/ui/Spinner'
import { ErrorMsg } from '../../components/ui/ErrorMsg'
import { Button } from '../../components/ui/Button'

const fmt = (n: string | number) => `৳ ${Number(n || 0).toFixed(2)}`

export default function OutletOverview() {
  const { outletId } = useParams<{ outletId: string }>()
  const id = Number(outletId)

  const outlet   = useOutlet(id)
  const inventory = useInventory(id)
  const sales     = useSales(id, 5)
  const topItems  = useTopItemsOutlet(id)

  if (outlet.isLoading) return <div className="flex h-full items-center justify-center"><Spinner size="lg" /></div>
  if (outlet.error)     return <div className="p-6"><ErrorMsg message={outlet.error.message} /></div>

  const o = outlet.data!
  const inv = inventory.data ?? []
  const lowStock = inv.filter((i) => i.quantity < 10)
  const totalStock = inv.reduce((s, i) => s + i.quantity, 0)

  return (
    <div className="p-3 sm:p-6 max-w-5xl mx-auto">
      <PageHeader title={o.name} subtitle={o.location ?? 'No location set'} action={<Link to={`/outlet/${id}/new-sale`}><Button>New Sale</Button></Link>} />

      <div className="mb-6 grid grid-cols-2 gap-3 sm:gap-4 sm:grid-cols-4">
        <StatCard label="Menu Items"   value={inv.length} />
        <StatCard label="Total Stock"  value={totalStock} accent="teal" />
        <StatCard label="Low Stock"    value={lowStock.length} accent={lowStock.length > 0 ? 'red' : 'stone'} />
        <StatCard label="Recent Sales" value={(sales.data ?? []).length} sub="last 5" accent="amber" />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-stone-100 bg-white p-5 shadow-sm">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display font-semibold text-stone-800">Recent Transactions</h2>
            <Link to={`/outlet/${id}/sales`} className="text-xs font-medium text-amber-600 hover:underline">View all</Link>
          </div>
          {sales.isLoading ? <Spinner /> : (sales.data ?? []).length === 0 ? (
            <p className="py-6 text-center text-sm text-stone-400">No sales yet</p>
          ) : (
            <div className="divide-y divide-stone-50">
              {(sales.data ?? []).map((s) => (
                <div key={s.id} className="flex items-center justify-between py-2.5">
                  <div>
                    <p className="font-mono text-sm font-medium text-stone-700">{s.receipt_number}</p>
                    <p className="text-xs text-stone-400">{new Date(s.created_at).toLocaleString()}</p>
                  </div>
                  <span className="font-semibold text-amber-600">{fmt(s.total_amount)}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-xl border border-stone-100 bg-white p-5 shadow-sm">
          <h2 className="mb-3 font-display font-semibold text-stone-800">Top Sellers</h2>
          {topItems.isLoading ? <Spinner /> : (topItems.data?.top_items ?? []).length === 0 ? (
            <p className="py-6 text-center text-sm text-stone-400">No sales data yet</p>
          ) : (
            <div className="space-y-2">
              {(topItems.data?.top_items ?? []).map((item, i) => (
                <div key={item.menu_item_id} className="flex items-center gap-3">
                  <span className="w-4 font-mono text-xs text-stone-300">{i + 1}.</span>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-stone-800">{item.item_name}</p>
                    <p className="text-xs text-stone-400">{item.total_qty_sold} sold · {fmt(item.total_revenue)}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {lowStock.length > 0 && (
          <div className="rounded-xl border border-red-100 bg-red-50 p-5 lg:col-span-2">
            <h2 className="mb-3 font-display font-semibold text-red-600">Low Stock Alerts</h2>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {lowStock.map((item) => (
                <div key={item.id} className="flex items-center justify-between rounded-lg bg-white px-3 py-2 shadow-sm">
                  <span className="truncate text-sm font-medium text-red-800">{item.item_name}</span>
                  <Badge color="red">{item.quantity}</Badge>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
