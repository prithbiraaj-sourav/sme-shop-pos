export interface Outlet {
  id: number
  name: string
  location: string | null
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface MenuItem {
  id: number
  name: string
  description: string | null
  base_price: string
  category: string | null
  is_active: boolean
}

export interface Assignment {
  id: number
  outlet_id: number
  outlet_name: string
  menu_item_id: number
  item_name: string
  category: string | null
  base_price: string
  price_override: string | null
  effective_price: string
  is_available: boolean
}

export interface OutletMenuEntry {
  assignment_id: number
  menu_item_id: number
  name: string
  description: string | null
  category: string | null
  base_price: string
  effective_price: string
  price_override: string | null
  is_available: boolean
  stock: number
}

export interface InventoryItem {
  id: number
  outlet_id: number
  menu_item_id: number
  item_name: string
  category: string | null
  quantity: number
  updated_at: string
}

export interface SaleLineItem {
  menu_item_id: number
  item_name: string
  quantity: number
  unit_price: string
  subtotal: string
}

export interface Sale {
  id: number
  outlet_id: number
  receipt_number: string
  total_amount: string
  notes: string | null
  created_at: string
  items: SaleLineItem[]
  outlet_name?: string
}

export interface TopSellingItem {
  menu_item_id: number
  item_name: string
  category: string | null
  total_qty_sold: number
  total_revenue: string
}

export interface OutletTopItems {
  outlet_id: number
  outlet_name: string
  top_items: TopSellingItem[]
}

export interface RevenueRow {
  outlet_id: number
  outlet_name: string
  location: string | null
  total_transactions: number
  total_revenue: string
}

export interface SalesSummary {
  total_sales: number
  total_revenue: string
  avg_order_value: string
}

export interface ApiResponse<T> {
  success: boolean
  data: T
}

export interface CartItem extends OutletMenuEntry {
  qty: number
}
