import React from 'react'

type Accent = 'amber' | 'teal' | 'red' | 'stone'

interface Props {
  label: string
  value: string | number
  sub?: string
  accent?: Accent
}

const accents: Record<Accent, string> = {
  amber: 'text-amber-600',
  teal:  'text-teal-600',
  red:   'text-red-500',
  stone: 'text-stone-700',
}

export function StatCard({ label, value, sub, accent = 'stone' }: Props) {
  return (
    <div className="rounded-xl border border-stone-100 bg-white p-4 shadow-sm">
      <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-400 leading-tight">
        {label}
      </p>
      <p className={`mt-1 font-display text-xl sm:text-2xl font-bold ${accents[accent]}`}>
        {value}
      </p>
      {sub && <p className="mt-0.5 text-xs text-stone-400">{sub}</p>}
    </div>
  )
}
