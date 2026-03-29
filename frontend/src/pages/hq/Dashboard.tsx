import React from 'react'
import { useRevenue, useSummary, useOutlets, useMenuItems, useTopItems } from '../../hooks/queries'
import { StatCard } from '../../components/ui/StatCard'
import { Spinner } from '../../components/ui/Spinner'
import { PageHeader } from '../../components/layout/PageHeader'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts'

const COLORS = ['#f59e0b', '#0d9488', '#8b5cf6', '#f43f5e', '#3b82f6']
const fmt = (n: string | number) => `৳ ${Number(n || 0).toFixed(2)}`

export default function HQDashboard() {
  const revenue = useRevenue()
  const summary = useSummary()
  const outlets = useOutlets()
  const menu    = useMenuItems()
  const topAll  = useTopItems()

  if (revenue.isLoading || summary.isLoading) {
    return <div className="flex h-full items-center justify-center"><Spinner size="lg" /></div>
  }

  const chartData = (revenue.data ?? []).map((r) => ({
    name: r.outlet_name,
    revenue: parseFloat(r.total_revenue),
  }))

  return (
    <div className="p-3 sm:p-6 max-w-5xl mx-auto">
      <PageHeader title="Dashboard" subtitle="Overview across all outlets" />

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4 mb-6 sm:mb-8">
        <StatCard label="Total Revenue"  value={fmt(summary.data?.total_revenue ?? 0)} accent="amber" />
        <StatCard label="Total Sales"    value={summary.data?.total_sales ?? '—'} accent="teal" />
        <StatCard label="Outlets"        value={(outlets.data ?? []).filter((o) => o.is_active).length} />
        <StatCard label="Menu Items"     value={(menu.data ?? []).filter((m) => m.is_active).length} />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-stone-100 bg-white p-4 sm:p-5 shadow-sm">
          <h2 className="mb-3 sm:mb-4 font-display font-semibold text-stone-800">Revenue by Outlet</h2>
          {chartData.length === 0 ? (
            <p className="py-10 text-center text-sm text-stone-400">No sales recorded yet</p>
          ) : (
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={chartData} margin={{ left: -10 }}>
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 10 }} tickFormatter={(v) => `৳${v}`} width={50} />
                <Tooltip formatter={(v: number) => [fmt(v), 'Revenue']} contentStyle={{ borderRadius: 8, border: '1px solid #e7e5e4', fontSize: 12 }} />
                <Bar dataKey="revenue" radius={[5, 5, 0, 0]}>
                  {chartData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="rounded-xl border border-stone-100 bg-white p-4 sm:p-5 shadow-sm">
          <h2 className="mb-3 sm:mb-4 font-display font-semibold text-stone-800">Top Sellers</h2>
          <div className="space-y-4 max-h-52 overflow-y-auto">
            {(topAll.data ?? []).map((outlet) => (
              <div key={outlet.outlet_id}>
                <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-stone-400">
                  {outlet.outlet_name}
                </p>
                {outlet.top_items.length === 0 ? (
                  <p className="text-xs text-stone-300">No sales yet</p>
                ) : (
                  <ol className="space-y-1">
                    {outlet.top_items.slice(0, 3).map((item, i) => (
                      <li key={item.menu_item_id} className="flex items-center justify-between text-sm">
                        <span className="flex items-center gap-2 min-w-0">
                          <span className="flex-none w-4 font-mono text-xs text-stone-300">{i + 1}.</span>
                          <span className="truncate">{item.item_name}</span>
                        </span>
                        <span className="flex-none text-xs text-stone-400 ml-2">{item.total_qty_sold} sold</span>
                      </li>
                    ))}
                  </ol>
                )}
              </div>
            ))}
            {(topAll.data ?? []).length === 0 && (
              <p className="py-6 text-center text-sm text-stone-400">No sales data yet</p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
