import { PoolClient } from 'pg';
import pool from '../config/database';
import { Sale, SaleWithItems, SaleItemRow } from '../types';

interface ResolvedItem {
  menu_item_id: number;
  quantity: number;
  unit_price: number;
}

export const nextReceiptNumber = async (outletId: number, client: PoolClient): Promise<string> => {
  const { rows } = await client.query<{ last_seq: number }>(
    `INSERT INTO receipt_counters (outlet_id, last_seq)
     VALUES ($1, 1)
     ON CONFLICT (outlet_id)
     DO UPDATE SET last_seq = receipt_counters.last_seq + 1
     RETURNING last_seq`,
    [outletId]
  );
  const seq = rows[0].last_seq;
  return `RCP-${String(outletId).padStart(3, '0')}-${String(seq).padStart(6, '0')}`;
};

export const createSale = async (
  outletId: number,
  receiptNumber: string,
  totalAmount: string,
  notes: string | undefined,
  client: PoolClient
): Promise<Sale> => {
  const { rows } = await client.query<Sale>(
    `INSERT INTO sales (outlet_id, receipt_number, total_amount, notes)
     VALUES ($1, $2, $3, $4)
     RETURNING *`,
    [outletId, receiptNumber, totalAmount, notes ?? null]
  );
  return rows[0];
};

export const createSaleItems = async (
  saleId: number,
  items: ResolvedItem[],
  client: PoolClient
): Promise<SaleItemRow[]> => {
  const values = items
    .map((_, i) => {
      const b = i * 4;
      return `($${b + 1}, $${b + 2}, $${b + 3}, $${b + 4})`;
    })
    .join(', ');

  const params: (number | string)[] = [];
  items.forEach((it) => {
    params.push(saleId, it.menu_item_id, it.quantity, it.unit_price);
  });

  const { rows } = await client.query<SaleItemRow>(
    `INSERT INTO sale_items (sale_id, menu_item_id, quantity, unit_price) VALUES ${values} RETURNING *`,
    params
  );
  return rows;
};

export const findByOutlet = async (
  outletId: number,
  { limit = 50, offset = 0 }: { limit?: number; offset?: number } = {}
): Promise<SaleWithItems[]> => {
  const { rows } = await pool.query<SaleWithItems>(
    `SELECT
       s.id, s.receipt_number, s.total_amount, s.notes, s.created_at,
       o.name AS outlet_name,
       json_agg(
         json_build_object(
           'menu_item_id', si.menu_item_id,
           'item_name',    mi.name,
           'quantity',     si.quantity,
           'unit_price',   si.unit_price,
           'subtotal',     si.subtotal
         ) ORDER BY si.id
       ) AS items
     FROM sales s
     JOIN outlets    o  ON o.id  = s.outlet_id
     JOIN sale_items si ON si.sale_id = s.id
     JOIN menu_items mi ON mi.id = si.menu_item_id
     WHERE s.outlet_id = $1
     GROUP BY s.id, o.name
     ORDER BY s.created_at DESC
     LIMIT $2 OFFSET $3`,
    [outletId, limit, offset]
  );
  return rows;
};

export const findById = async (saleId: number): Promise<SaleWithItems | null> => {
  const { rows } = await pool.query<SaleWithItems>(
    `SELECT
       s.*, o.name AS outlet_name,
       json_agg(
         json_build_object(
           'menu_item_id', si.menu_item_id,
           'item_name',    mi.name,
           'quantity',     si.quantity,
           'unit_price',   si.unit_price,
           'subtotal',     si.subtotal
         ) ORDER BY si.id
       ) AS items
     FROM sales s
     JOIN outlets    o  ON o.id  = s.outlet_id
     JOIN sale_items si ON si.sale_id = s.id
     JOIN menu_items mi ON mi.id = si.menu_item_id
     WHERE s.id = $1
     GROUP BY s.id, o.name`,
    [saleId]
  );
  return rows[0] ?? null;
};
