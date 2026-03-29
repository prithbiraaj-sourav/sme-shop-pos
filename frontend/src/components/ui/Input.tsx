import React from 'react'

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
}

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string
  error?: string
  children: React.ReactNode
}

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string
  error?: string
}

const baseInput = 'w-full rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm text-stone-900 placeholder-stone-400 transition focus:border-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-400/20'

export function Input({ label, error, className = '', ...rest }: InputProps) {
  return (
    <div className="w-full">
      {label && (
        <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-stone-400">
          {label}
        </label>
      )}
      <input className={`${baseInput} ${error ? 'border-red-300' : ''} ${className}`} {...rest} />
      {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
    </div>
  )
}

export function Select({ label, error, children, className = '', ...rest }: SelectProps) {
  return (
    <div className="w-full">
      {label && (
        <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-stone-400">
          {label}
        </label>
      )}
      <select className={`${baseInput} ${error ? 'border-red-300' : ''} ${className}`} {...rest}>
        {children}
      </select>
      {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
    </div>
  )
}

export function Textarea({ label, error, className = '', ...rest }: TextareaProps) {
  return (
    <div className="w-full">
      {label && (
        <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-stone-400">
          {label}
        </label>
      )}
      <textarea className={`${baseInput} resize-none ${error ? 'border-red-300' : ''} ${className}`} {...rest} />
      {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
    </div>
  )
}
