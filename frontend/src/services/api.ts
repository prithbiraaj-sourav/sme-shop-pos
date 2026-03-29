import axios from 'axios'
import type {
  Outlet, MenuItem, Assignment, OutletMenuEntry,
  InventoryItem, Sale, RevenueRow, SalesSummary,
  OutletTopItems,
} from '../types'

const http = axios.create({
  baseURL: import.meta.env.VITE_API_URL
    ? `${import.meta.env.VITE_API_URL}/api/v1`
    : '/api/v1',
  timeout: 15000,
})

// Unwrap the { success, data } envelope so callers get T directly
http.interceptors.response.use(
  (res) => res.data?.data ?? res.data,
  (err) => {
    const msg =
      err.response?.data?.message ??
      err.response?.data?.errors?.[0]?.message ??
      err.message ??
      'Something went wrong'
    return Promise.reject(new Error(msg))
  }
)

export const outletsApi = {
  list:   ()                                    : Promise<Outlet[]>  => http.get('/outlets'),
  get:    (id: number)                          : Promise<Outlet>    => http.get(`/outlets/${id}`),
  create: (d: Partial<Outlet>)                  : Promise<Outlet>    => http.post('/outlets', d),
  update: (id: number, d: Partial<Outlet>)      : Promise<Outlet>    => http.patch(`/outlets/${id}`, d),
}

export const menuApi = {
  list:   (params?: object)                     : Promise<MenuItem[]>  => http.get('/menu-items', { params }),
  get:    (id: number)                          : Promise<MenuItem>    => http.get(`/menu-items/${id}`),
  create: (d: object)                           : Promise<MenuItem>    => http.post('/menu-items', d),
  update: (id: number, d: object)               : Promise<MenuItem>    => http.patch(`/menu-items/${id}`, d),
}

export const assignmentsApi = {
  list:       ()                                                                          : Promise<Assignment[]>      => http.get('/assignments'),
  assign:     (outlet_id: number, menu_item_id: number, price_override?: number | null)  : Promise<Assignment>        => http.post('/assignments', { outlet_id, menu_item_id, price_override }),
  unassign:   (outletId: number, itemId: number)                                          : Promise<Assignment>        => http.delete(`/assignments/${outletId}/${itemId}`),
  outletMenu: (outletId: number)                                                           : Promise<OutletMenuEntry[]> => http.get(`/outlets/${outletId}/menu`),
}

export const inventoryApi = {
  byOutlet: (outletId: number)                                          : Promise<InventoryItem[]> => http.get(`/outlets/${outletId}/inventory`),
  setStock: (outletId: number, menu_item_id: number, quantity: number)  : Promise<InventoryItem>  => http.put(`/outlets/${outletId}/inventory`, { menu_item_id, quantity }),
}

export const salesApi = {
  create:   (outlet_id: number, items: { menu_item_id: number; quantity: number }[], notes?: string) : Promise<Sale>    => http.post('/sales', { outlet_id, items, notes }),
  byOutlet: (outletId: number, params?: object)                                                        : Promise<Sale[]>  => http.get(`/outlets/${outletId}/sales`, { params }),
  get:      (id: number)                                                                               : Promise<Sale>    => http.get(`/sales/${id}`),
}

export const reportsApi = {
  revenue:        (params?: object)                   : Promise<RevenueRow[]>     => http.get('/reports/revenue', { params }),
  summary:        (params?: object)                   : Promise<SalesSummary>     => http.get('/reports/summary', { params }),
  topItems:       (params?: object)                   : Promise<OutletTopItems[]> => http.get('/reports/top-items', { params }),
  topItemsOutlet: (outletId: number, params?: object) : Promise<OutletTopItems>   => http.get(`/reports/top-items/${outletId}`, { params }),
}
