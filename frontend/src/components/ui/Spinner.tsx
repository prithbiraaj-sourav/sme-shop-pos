import React from 'react'

interface Props {
  size?: 'sm' | 'md' | 'lg'
}

const sizes = {
  sm: 'h-3.5 w-3.5',
  md: 'h-5 w-5',
  lg: 'h-7 w-7',
}

export function Spinner({ size = 'md' }: Props) {
  return (
    <div
      className={`${sizes[size]} animate-spin rounded-full border-2 border-stone-200 border-t-amber-500`}
      role="status"
      aria-label="loading"
    />
  )
}
