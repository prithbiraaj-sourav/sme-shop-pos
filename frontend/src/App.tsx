import React, { useState, useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { useOutlets } from './hooks/queries'
import { Sidebar } from './components/layout/Sidebar'

import HQDashboard  from './pages/hq/Dashboard'
import HQOutlets    from './pages/hq/Outlets'
import MasterMenu   from './pages/hq/MasterMenu'
import Assignments  from './pages/hq/Assignments'
import Reports      from './pages/hq/Reports'

import OutletOverview  from './pages/outlet/Overview'
import OutletMenu      from './pages/outlet/Menu'
import OutletInventory from './pages/outlet/Inventory'
import OutletSales     from './pages/outlet/Sales'
import NewSale         from './pages/outlet/NewSale'

function Shell({ children }: { children: React.ReactNode }) {
  const { data: outlets = [] } = useOutlets()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const location = useLocation()

  // Close sidebar on navigation
  useEffect(() => { setSidebarOpen(false) }, [location.pathname])

  return (
    <div className="flex h-screen overflow-hidden bg-stone-50">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-20 bg-stone-900/40 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar — hidden on mobile unless open */}
      <div className={`
        fixed inset-y-0 left-0 z-30 lg:static lg:z-auto lg:flex
        transition-transform duration-200 ease-in-out
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        <Sidebar outlets={outlets} onClose={() => setSidebarOpen(false)} />
      </div>

      <div className="flex flex-1 flex-col min-w-0 overflow-hidden">
        {/* Mobile top bar */}
        <header className="flex items-center gap-3 border-b border-stone-100 bg-white px-4 py-3 lg:hidden">
          <button
            onClick={() => setSidebarOpen(true)}
            className="rounded-lg p-2 text-stone-500 hover:bg-stone-100 transition"
            aria-label="open menu"
          >
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
          <span className="font-display font-bold text-stone-900">FnB HQ</span>
        </header>

        <main className="flex-1 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  )
}

function AppRoutes() {
  return (
    <Shell>
      <Routes>
        <Route path="/"                           element={<Navigate to="/hq" replace />} />
        <Route path="/hq"                         element={<HQDashboard />} />
        <Route path="/hq/outlets"                 element={<HQOutlets />} />
        <Route path="/hq/menu"                    element={<MasterMenu />} />
        <Route path="/hq/assignments"             element={<Assignments />} />
        <Route path="/hq/reports"                 element={<Reports />} />
        <Route path="/outlet/:outletId"           element={<OutletOverview />} />
        <Route path="/outlet/:outletId/menu"      element={<OutletMenu />} />
        <Route path="/outlet/:outletId/inventory" element={<OutletInventory />} />
        <Route path="/outlet/:outletId/sales"     element={<OutletSales />} />
        <Route path="/outlet/:outletId/new-sale"  element={<NewSale />} />
      </Routes>
    </Shell>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  )
}
