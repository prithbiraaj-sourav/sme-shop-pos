import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  outletsApi, menuApi, assignmentsApi,
  inventoryApi, salesApi, reportsApi,
} from '../services/api'

export const keys = {
  outlets:        ['outlets']                             as const,
  outlet:         (id: number) => ['outlets', id]         as const,
  menuItems:      ['menu-items']                          as const,
  menuItem:       (id: number) => ['menu-items', id]      as const,
  assignments:    ['assignments']                         as const,
  outletMenu:     (id: number) => ['outlet-menu', id]     as const,
  inventory:      (id: number) => ['inventory', id]       as const,
  sales:          (id: number) => ['sales', 'outlet', id] as const,
  revenue:        ['reports', 'revenue']                  as const,
  summary:        ['reports', 'summary']                  as const,
  topItems:       ['reports', 'top-items']                as const,
  topItemsOutlet: (id: number) => ['reports', 'top-items', id] as const,
}

export function useOutlets() {
  return useQuery({ queryKey: keys.outlets, queryFn: () => outletsApi.list() })
}

export function useOutlet(id: number) {
  return useQuery({ queryKey: keys.outlet(id), queryFn: () => outletsApi.get(id), enabled: !!id })
}

export function useMenuItems(params?: object) {
  return useQuery({ queryKey: keys.menuItems, queryFn: () => menuApi.list(params) })
}

export function useAssignments() {
  return useQuery({ queryKey: keys.assignments, queryFn: () => assignmentsApi.list() })
}

export function useOutletMenu(outletId: number) {
  return useQuery({
    queryKey: keys.outletMenu(outletId),
    queryFn: () => assignmentsApi.outletMenu(outletId),
    enabled: !!outletId,
  })
}

export function useInventory(outletId: number) {
  return useQuery({
    queryKey: keys.inventory(outletId),
    queryFn:  () => inventoryApi.byOutlet(outletId),
    enabled:  !!outletId,
  })
}

export function useSales(outletId: number, limit = 100) {
  return useQuery({
    queryKey: keys.sales(outletId),
    queryFn:  () => salesApi.byOutlet(outletId, { limit }),
    enabled:  !!outletId,
  })
}

export function useRevenue() {
  return useQuery({ queryKey: keys.revenue, queryFn: () => reportsApi.revenue() })
}

export function useSummary() {
  return useQuery({ queryKey: keys.summary, queryFn: () => reportsApi.summary() })
}

export function useTopItems() {
  return useQuery({ queryKey: keys.topItems, queryFn: () => reportsApi.topItems({ limit: 5 }) })
}

export function useTopItemsOutlet(outletId: number) {
  return useQuery({
    queryKey: keys.topItemsOutlet(outletId),
    queryFn:  () => reportsApi.topItemsOutlet(outletId, { limit: 5 }),
    enabled:  !!outletId,
  })
}

export function useCreateOutlet() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: outletsApi.create,
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.outlets }),
  })
}

export function useUpdateOutlet() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: object }) => outletsApi.update(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.outlets }),
  })
}

export function useCreateMenuItem() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: menuApi.create,
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.menuItems }),
  })
}

export function useUpdateMenuItem() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: object }) => menuApi.update(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.menuItems }),
  })
}

export function useAssignItem() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ outlet_id, menu_item_id, price_override }: {
      outlet_id: number; menu_item_id: number; price_override?: number | null
    }) => assignmentsApi.assign(outlet_id, menu_item_id, price_override),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.assignments })
      qc.invalidateQueries({ queryKey: ['outlet-menu'] })
    },
  })
}

export function useUnassignItem() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ outletId, itemId }: { outletId: number; itemId: number }) =>
      assignmentsApi.unassign(outletId, itemId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.assignments })
      qc.invalidateQueries({ queryKey: ['outlet-menu'] })
    },
  })
}

export function useSetStock(outletId: number) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ menu_item_id, quantity }: { menu_item_id: number; quantity: number }) =>
      inventoryApi.setStock(outletId, menu_item_id, quantity),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.inventory(outletId) })
      qc.invalidateQueries({ queryKey: keys.outletMenu(outletId) })
    },
  })
}

export function useCreateSale(outletId: number) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ items, notes }: {
      items: { menu_item_id: number; quantity: number }[]; notes?: string
    }) => salesApi.create(outletId, items, notes),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.sales(outletId) })
      qc.invalidateQueries({ queryKey: keys.inventory(outletId) })
      qc.invalidateQueries({ queryKey: keys.outletMenu(outletId) })
      qc.invalidateQueries({ queryKey: keys.revenue })
      qc.invalidateQueries({ queryKey: keys.summary })
      qc.invalidateQueries({ queryKey: keys.topItems })
      qc.invalidateQueries({ queryKey: keys.topItemsOutlet(outletId) })
    },
  })
}
