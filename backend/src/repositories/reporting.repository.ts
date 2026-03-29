import pool from '../config/database';
import {
  RevenueByOutletRow,
  TopSellingItem,
  OutletTopItems,
  SalesSummary,
  DateRangeQuery,
} from '../types';

export const revenueByOutlet = async ({ from, to }: DateRangeQuery = {}): Promise<RevenueByOutletRow[]> => {
  const params: string[] = [];
  let where = '';
  if (from) { params.push(from); where += ` AND s.created_at >= $${params.length}`; }
  if (to)   { params.push(to);   where += ` AND s.created_at <= $${params.length}`; }

  const { rows } = await pool.query<RevenueByOutletRow>(
    `SELECT
       o.id          AS outlet_id,
       o.name        AS outlet_name,
       o.location,
       COUNT(s.id)::int                   AS total_transactions,
       COALESCE(SUM(s.total_amount), 0)   AS total_revenue
     FROM outlets o
     LEFT JOIN sales s ON s.outlet_id = o.id ${where ? 'WHERE TRUE' + where : ''}
     GROUP BY o.id, o.name, o.location
     ORDER BY total_revenue DESC`,
    params
  );
  return rows;
};

export const topSellingItemsByOutlet = async (
  outletId: number,
  limit = 5
): Promise<TopSellingItem[]> => {
  const { rows } = await pool.query<TopSellingItem>(
    `SELECT
       mi.id         AS menu_item_id,
       mi.name       AS item_name,
       mi.category,
       SUM(si.quantity)::int  AS total_qty_sold,
       SUM(si.subtotal)       AS total_revenue
     FROM sale_items si
     JOIN sales      s  ON s.id  = si.sale_id
     JOIN menu_items mi ON mi.id = si.menu_item_id
     WHERE s.outlet_id = $1
     GROUP BY mi.id, mi.name, mi.category
     ORDER BY total_qty_sold DESC
     LIMIT $2`,
    [outletId, limit]
  );
  return rows;
};

export const topSellingItemsAllOutlets = async (limit = 5): Promise<OutletTopItems[]> => {
  const { rows: outlets } = await pool.query<{ id: number; name: string }>(
    'SELECT id, name FROM outlets WHERE is_active = TRUE ORDER BY id'
  );

  const results: OutletTopItems[] = [];
  for (const outlet of outlets) {
    const items = await topSellingItemsByOutlet(outlet.id, limit);
    results.push({ outlet_id: outlet.id, outlet_name: outlet.name, top_items: items });
  }
  return results;
};

export const salesSummary = async ({ from, to }: DateRangeQuery = {}): Promise<SalesSummary> => {
  const params: string[] = [];
  let where = '';
  if (from) { params.push(from); where += ` AND created_at >= $${params.length}`; }
  if (to)   { params.push(to);   where += ` AND created_at <= $${params.length}`; }

  const { rows } = await pool.query<SalesSummary>(
    `SELECT
       COUNT(*)::int                  AS total_sales,
       COALESCE(SUM(total_amount), 0) AS total_revenue,
       COALESCE(AVG(total_amount), 0) AS avg_order_value
     FROM sales WHERE TRUE ${where}`,
    params
  );
  return rows[0];
};
