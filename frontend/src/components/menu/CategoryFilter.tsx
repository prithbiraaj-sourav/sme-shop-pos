import React from 'react'

interface Props {
  categories: string[]
  selected: string
  onChange: (cat: string) => void
}

export function CategoryFilter({ categories, selected, onChange }: Props) {
  if (categories.length === 0) return null

  const pillClass = (active: boolean) =>
    `rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
      active
        ? 'border-amber-500 bg-amber-500 text-white'
        : 'border-stone-200 bg-white text-stone-600 hover:border-stone-300 hover:bg-stone-50'
    }`

  return (
    <div className="flex flex-wrap gap-2">
      <button className={pillClass(!selected)} onClick={() => onChange('')}>
        All
      </button>
      {categories.map((c) => (
        <button key={c} className={pillClass(selected === c)} onClick={() => onChange(c)}>
          {c}
        </button>
      ))}
    </div>
  )
}
