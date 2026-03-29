import React from 'react'

type Color = 'green' | 'amber' | 'red' | 'gray' | 'blue'

interface Props {
  color?: Color
  children: React.ReactNode
}

const styles: Record<Color, string> = {
  green: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200',
  amber: 'bg-amber-50 text-amber-700 ring-1 ring-amber-200',
  red:   'bg-red-50 text-red-600 ring-1 ring-red-200',
  gray:  'bg-stone-100 text-stone-600 ring-1 ring-stone-200',
  blue:  'bg-blue-50 text-blue-700 ring-1 ring-blue-200',
}

export function Badge({ color = 'gray', children }: Props) {
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${styles[color]}`}>
      {children}
    </span>
  )
}
