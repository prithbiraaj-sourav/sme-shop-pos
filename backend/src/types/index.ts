// ─── Domain Models ────────────────────────────────────────────────────────────

export interface Outlet {
  id: number;
  name: string;
  location: string | null;
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface MenuItem {
  id: number;
  name: string;
  description: string | null;
  base_price: string; // pg returns NUMERIC as string
  category: string | null;
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface OutletMenuItem {
  id: number;
  outlet_id: number;
  menu_item_id: number;
  price_override: string | null;
  is_available: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface OutletMenuView {
  assignment_id: number;
  menu_item_id: number;
  name: string;
  description: string | null;
  category: string | null;
  base_price: string;
  effective_price: string;
  price_override: string | null;
  is_available: boolean;
  stock: number;
}

export interface AssignmentView {
  id: number;
  outlet_id: number;
  outlet_name: string;
  menu_item_id: number;
  item_name: string;
  category: string | null;
  base_price: string;
  price_override: string | null;
  effective_price: string;
  is_available: boolean;
}

export interface InventoryRow {
  id: number;
  outlet_id: number;
  menu_item_id: number;
  item_name: string;
  category: string | null;
  quantity: number;
  updated_at: Date;
}

export interface Sale {
  id: number;
  outlet_id: number;
  receipt_number: string;
  total_amount: string;
  notes: string | null;
  created_at: Date;
}

export interface SaleWithItems extends Sale {
  outlet_name?: string;
  items: SaleLineItem[];
}

export interface SaleLineItem {
  menu_item_id: number;
  item_name: string;
  quantity: number;
  unit_price: string;
  subtotal: string;
}

export interface SaleItemRow {
  id: number;
  sale_id: number;
  menu_item_id: number;
  quantity: number;
  unit_price: string;
  subtotal: string;
  created_at: Date;
}

// ─── Report Types ──────────────────────────────────────────────────────────────

export interface RevenueByOutletRow {
  outlet_id: number;
  outlet_name: string;
  location: string | null;
  total_transactions: number;
  total_revenue: string;
}

export interface TopSellingItem {
  menu_item_id: number;
  item_name: string;
  category: string | null;
  total_qty_sold: number;
  total_revenue: string;
}

export interface OutletTopItems {
  outlet_id: number;
  outlet_name: string;
  top_items: TopSellingItem[];
}

export interface SalesSummary {
  total_sales: number;
  total_revenue: string;
  avg_order_value: string;
}

// ─── Request Body Types ────────────────────────────────────────────────────────

export interface CreateOutletBody {
  name: string;
  location?: string;
}

export interface UpdateOutletBody {
  name?: string;
  location?: string;
  is_active?: boolean;
}

export interface CreateMenuItemBody {
  name: string;
  description?: string;
  base_price: number;
  category?: string;
}

export interface UpdateMenuItemBody {
  name?: string;
  description?: string;
  base_price?: number;
  category?: string;
  is_active?: boolean;
}

export interface AssignMenuItemBody {
  outlet_id: number;
  menu_item_id: number;
  price_override?: number | null;
}

export interface SetStockBody {
  menu_item_id: number;
  quantity: number;
}

export interface SaleItemInput {
  menu_item_id: number;
  quantity: number;
}

export interface CreateSaleBody {
  outlet_id: number;
  items: SaleItemInput[];
  notes?: string;
}

// ─── Query param helpers ───────────────────────────────────────────────────────

export interface DateRangeQuery {
  from?: string;
  to?: string;
}

export interface PaginationQuery {
  limit?: string;
  offset?: string;
}
