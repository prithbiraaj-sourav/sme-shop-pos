import { PoolClient } from 'pg';
import pool from '../config/database';
import { InventoryRow } from '../types';

interface InventoryRecord {
  id: number;
  outlet_id: number;
  menu_item_id: number;
  quantity: number;
  updated_at: Date;
}

export const findByOutlet = async (outletId: number): Promise<InventoryRow[]> => {
  const { rows } = await pool.query<InventoryRow>(
    `SELECT
       inv.id,
       inv.outlet_id,
       inv.menu_item_id,
       mi.name  AS item_name,
       mi.category,
       inv.quantity,
       inv.updated_at
     FROM inventory inv
     JOIN menu_items mi ON mi.id = inv.menu_item_id
     WHERE inv.outlet_id = $1
     ORDER BY mi.category, mi.name`,
    [outletId]
  );
  return rows;
};

export const upsert = async (
  outletId: number,
  menuItemId: number,
  quantity: number,
  client?: PoolClient
): Promise<InventoryRecord> => {
  const db = client ?? pool;
  const { rows } = await db.query<InventoryRecord>(
    `INSERT INTO inventory (outlet_id, menu_item_id, quantity)
     VALUES ($1, $2, $3)
     ON CONFLICT (outlet_id, menu_item_id)
     DO UPDATE SET quantity = $3, updated_at = NOW()
     RETURNING *`,
    [outletId, menuItemId, quantity]
  );
  return rows[0];
};

export const deductStock = async (
  outletId: number,
  menuItemId: number,
  qty: number,
  client: PoolClient
): Promise<InventoryRecord> => {
  const { rows } = await client.query<InventoryRecord>(
    `UPDATE inventory
     SET quantity = quantity - $1, updated_at = NOW()
     WHERE outlet_id = $2 AND menu_item_id = $3 AND quantity >= $1
     RETURNING *`,
    [qty, outletId, menuItemId]
  );

  if (rows.length === 0) {
    const cur = await client.query<{ quantity: number }>(
      'SELECT quantity FROM inventory WHERE outlet_id = $1 AND menu_item_id = $2',
      [outletId, menuItemId]
    );
    const have = cur.rows[0]?.quantity ?? 0;
    const err  = new Error(
      `Insufficient stock for item ${menuItemId}: requested ${qty}, available ${have}`
    ) as Error & { status: number };
    err.status = 422;
    throw err;
  }

  return rows[0];
};
