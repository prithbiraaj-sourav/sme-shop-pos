import React from 'react'

interface Props {
  title: string
  subtitle?: string
}

export function EmptyState({ title, subtitle }: Props) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="mb-3 h-10 w-10 rounded-full border-2 border-dashed border-stone-300" />
      <p className="font-semibold text-stone-600">{title}</p>
      {subtitle && <p className="mt-1 text-sm text-stone-400">{subtitle}</p>}
    </div>
  )
}
