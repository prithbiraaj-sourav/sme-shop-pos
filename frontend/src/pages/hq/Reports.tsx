import React, { useState } from 'react'
import type { TopSellingItem } from '../../types'
import { useRevenue, useSummary, useTopItems, useTopItemsOutlet, useOutlets } from '../../hooks/queries'
import { PageHeader } from '../../components/layout/PageHeader'
import { StatCard } from '../../components/ui/StatCard'
import { Select } from '../../components/ui/Input'
import { Spinner } from '../../components/ui/Spinner'
import { Table, Tr, Td } from '../../components/ui/Table'
import { EmptyState } from '../../components/ui/EmptyState'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, PieChart, Pie } from 'recharts'

const COLORS = ['#f59e0b', '#0d9488', '#8b5cf6', '#f43f5e', '#3b82f6']
const fmt = (n: string | number) => `৳ ${Number(n || 0).toFixed(2)}`

function TopItemsList({ items }: { items: TopSellingItem[] }) {
  if (items.length === 0) return <p className="py-4 text-center text-sm text-stone-400">No sales data yet</p>
  const max = items[0]?.total_qty_sold ?? 1
  return (
    <ol className="space-y-2">
      {items.map((item, i) => (
        <li key={item.menu_item_id}>
          <div className="mb-1 flex items-center justify-between text-sm gap-2">
            <span className="flex items-center gap-2 min-w-0">
              <span className="flex-none w-4 font-mono text-xs text-stone-300">{i + 1}.</span>
              <span className="truncate font-medium text-stone-800">{item.item_name}</span>
            </span>
            <span className="flex-none font-mono text-xs text-stone-400">{item.total_qty_sold} sold</span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-stone-100">
            <div className="h-full rounded-full bg-amber-400 transition-all" style={{ width: `${(item.total_qty_sold / max) * 100}%` }} />
          </div>
        </li>
      ))}
    </ol>
  )
}

function SelectedOutletTopItems({ outletId }: { outletId: number }) {
  const { data, isLoading } = useTopItemsOutlet(outletId)
  if (isLoading) return <Spinner />
  return <TopItemsList items={data?.top_items ?? []} />
}

export default function Reports() {
  const [selectedOutlet, setSelectedOutlet] = useState('')
  const summary = useSummary()
  const revenue = useRevenue()
  const topAll  = useTopItems()
  const { data: outlets } = useOutlets()

  const chartData = (revenue.data ?? []).map((r) => ({
    name: r.outlet_name,
    revenue: parseFloat(r.total_revenue ?? '0'),
    transactions: r.total_transactions,
  }))

  return (
    <div className="p-3 sm:p-6 max-w-5xl mx-auto">
      <PageHeader title="Reports" subtitle="Sales performance across all outlets" />

      {summary.isLoading ? <Spinner /> : (
        <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
          <StatCard label="Total Revenue"  value={fmt(summary.data?.total_revenue ?? 0)} accent="amber" />
          <StatCard label="Transactions"   value={summary.data?.total_sales ?? '—'} accent="teal" />
          <StatCard label="Avg Order"      value={fmt(summary.data?.avg_order_value ?? 0)} />
        </div>
      )}

      <div className="mb-4 sm:mb-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-stone-100 bg-white p-4 sm:p-5 shadow-sm">
          <h2 className="mb-3 font-display font-semibold text-stone-800">Revenue by Outlet</h2>
          {chartData.length === 0 ? <EmptyState title="No data yet" /> : (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={chartData} margin={{ left: -10 }}>
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 10 }} tickFormatter={(v) => `৳${v}`} width={55} />
                <Tooltip formatter={(v: number) => [fmt(v), 'Revenue']} contentStyle={{ borderRadius: 8, border: '1px solid #e7e5e4', fontSize: 12 }} />
                <Bar dataKey="revenue" radius={[5, 5, 0, 0]}>
                  {chartData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="rounded-xl border border-stone-100 bg-white p-4 sm:p-5 shadow-sm">
          <h2 className="mb-3 font-display font-semibold text-stone-800">Revenue Share</h2>
          {chartData.filter(d => d.revenue > 0).length === 0 ? <EmptyState title="No revenue yet" /> : (
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={chartData.filter(d => d.revenue > 0)}
                  dataKey="revenue"
                  nameKey="name"
                  cx="50%" cy="50%" outerRadius={75}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  labelLine={false}
                >
                  {chartData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip formatter={(v: number) => fmt(v)} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      <div className="mb-4 sm:mb-6 rounded-xl border border-stone-100 bg-white p-4 sm:p-5 shadow-sm">
        <h2 className="mb-3 font-display font-semibold text-stone-800">Outlet Performance</h2>
        {revenue.isLoading ? <Spinner /> : (
          <Table headers={['Outlet', 'Transactions', 'Revenue']}>
            {(revenue.data ?? []).map((r) => (
              <Tr key={r.outlet_id}>
                <Td>
                  <p className="font-medium text-stone-900">{r.outlet_name}</p>
                  {r.location && <p className="text-xs text-stone-400">{r.location}</p>}
                </Td>
                <Td className="text-stone-700">{r.total_transactions}</Td>
                <Td className="font-mono font-semibold text-amber-600">{fmt(r.total_revenue)}</Td>
              </Tr>
            ))}
          </Table>
        )}
      </div>

      <div className="rounded-xl border border-stone-100 bg-white p-4 sm:p-5 shadow-sm">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="font-display font-semibold text-stone-800">Top 5 Selling Items</h2>
          <Select value={selectedOutlet} onChange={(e) => setSelectedOutlet(e.target.value)} className="sm:w-44">
            <option value="">All Outlets</option>
            {(outlets ?? []).map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
          </Select>
        </div>

        {selectedOutlet ? (
          <SelectedOutletTopItems outletId={Number(selectedOutlet)} />
        ) : (
          topAll.isLoading ? <Spinner /> : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {(topAll.data ?? []).map((outlet) => (
                <div key={outlet.outlet_id}>
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-stone-400">{outlet.outlet_name}</p>
                  <TopItemsList items={outlet.top_items} />
                </div>
              ))}
            </div>
          )
        )}
      </div>
    </div>
  )
}
