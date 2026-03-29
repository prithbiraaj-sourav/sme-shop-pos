import React from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import type { Outlet } from '../../types'

interface Props {
  outlets: Outlet[]
  onClose: () => void
}

interface NavItem {
  to: string
  label: string
  end?: boolean
}

const hqNav: NavItem[] = [
  { to: '/hq',             label: 'Dashboard', end: true },
  { to: '/hq/outlets',     label: 'Outlets' },
  { to: '/hq/menu',        label: 'Master Menu' },
  { to: '/hq/assignments', label: 'Assignments' },
  { to: '/hq/reports',     label: 'Reports' },
]

function outletNav(id: number): NavItem[] {
  return [
    { to: `/outlet/${id}`,           label: 'Overview', end: true },
    { to: `/outlet/${id}/menu`,      label: 'Menu' },
    { to: `/outlet/${id}/inventory`, label: 'Inventory' },
    { to: `/outlet/${id}/sales`,     label: 'Sales' },
    { to: `/outlet/${id}/new-sale`,  label: 'New Sale' },
  ]
}

function NavGroup({ label, items }: { label: string; items: NavItem[] }) {
  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `block rounded-lg px-3 py-2 text-sm transition-colors ${
      isActive
        ? 'bg-black font-semibold text-white'
        : 'text-stone-600 hover:bg-stone-100 hover:text-stone-900'
    }`
  return (
    <div className="mb-4">
      <p className="mb-1 px-3 text-[10px] font-bold uppercase tracking-widest text-stone-400">
        {label}
      </p>
      <div className="space-y-0.5">
        {items.map((item) => (
          <NavLink key={item.to} to={item.to} end={item.end} className={linkClass}>
            {item.label}
          </NavLink>
        ))}
      </div>
    </div>
  )
}

export function Sidebar({ outlets, onClose }: Props) {
  const location = useLocation()
  const outletIdMatch = location.pathname.match(/^\/outlet\/(\d+)/)
  const activeOutletId = outletIdMatch ? Number(outletIdMatch[1]) : null
  const activeOutlet = outlets.find((o) => o.id === activeOutletId)

  return (
    <aside className="flex h-screen w-64 flex-none flex-col border-r border-stone-100 bg-white">
      <div className="flex items-center justify-between border-b border-stone-100 px-4 py-4">
        <div>
          <span className="font-display text-base font-bold text-stone-900">FnB HQ</span>
          <p className="text-xs text-stone-400">Management System</p>
        </div>
        {/* Close button — only visible on mobile */}
        <button
          onClick={onClose}
          className="rounded-lg p-1.5 text-stone-400 hover:bg-stone-100 transition lg:hidden"
          aria-label="close sidebar"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4">
        <NavGroup label="HQ" items={hqNav} />

        {outlets.length > 0 && (
          <div className="mb-4">
            <p className="mb-1 px-3 text-[10px] font-bold uppercase tracking-widest text-stone-400">
              Outlets
            </p>
            <div className="space-y-0.5">
              {outlets.map((o) => (
                <NavLink
                  key={o.id}
                  to={`/outlet/${o.id}`}
                  className={({ isActive }) =>
                    `block truncate rounded-lg px-3 py-2 text-sm transition-colors ${
                      isActive
                        ? 'bg-amber-50 font-semibold text-amber-700'
                        : 'text-stone-600 hover:bg-stone-100 hover:text-stone-900'
                    }`
                  }
                >
                  {o.name}
                </NavLink>
              ))}
            </div>
          </div>
        )}

        {activeOutlet && (
          <NavGroup label={activeOutlet.name} items={outletNav(activeOutlet.id)} />
        )}
      </nav>
    </aside>
  )
}
