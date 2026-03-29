import React from 'react'
import { Spinner } from './Spinner'

type Variant = 'primary' | 'secondary' | 'danger' | 'ghost'
type Size = 'sm' | 'md' | 'lg'

interface Props extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  size?: Size
  loading?: boolean
}

const base = 'inline-flex items-center justify-center gap-2 font-medium rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed'

const variants: Record<Variant, string> = {
  primary:   'bg-black text-white hover:bg-amber-600 focus:ring-amber-400',
  secondary: 'border border-stone-200 bg-white text-stone-700 hover:bg-stone-50 focus:ring-stone-300',
  danger:    'bg-red-500 text-white hover:bg-red-600 focus:ring-red-400',
  ghost:     'text-stone-600 hover:bg-stone-100 focus:ring-stone-300',
}

const sizes: Record<Size, string> = {
  sm: 'px-3 py-1.5 text-xs',
  md: 'px-4 py-2 text-sm',
  lg: 'px-5 py-2.5 text-base',
}

export function Button({ variant = 'primary', size = 'md', loading, children, disabled, ...rest }: Props) {
  return (
    <button
      className={[base, variants[variant], sizes[size]].join(' ')}
      disabled={disabled || loading}
      {...rest}
    >
      {loading ? <Spinner size="sm" /> : children}
    </button>
  )
}
