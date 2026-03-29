import pool from '../config/database';
import { OutletMenuView, AssignmentView, OutletMenuItem } from '../types';

export const findByOutlet = async (outletId: number): Promise<OutletMenuView[]> => {
  const { rows } = await pool.query<OutletMenuView>(
    `SELECT
       omi.id              AS assignment_id,
       mi.id               AS menu_item_id,
       mi.name,
       mi.description,
       mi.category,
       mi.base_price,
       COALESCE(omi.price_override, mi.base_price) AS effective_price,
       omi.price_override,
       omi.is_available,
       COALESCE(inv.quantity, 0)                   AS stock
     FROM outlet_menu_items omi
     JOIN menu_items mi  ON mi.id = omi.menu_item_id
     LEFT JOIN inventory inv
       ON inv.outlet_id = omi.outlet_id AND inv.menu_item_id = omi.menu_item_id
     WHERE omi.outlet_id = $1
       AND mi.is_active = TRUE
     ORDER BY mi.category, mi.name`,
    [outletId]
  );
  return rows;
};

export const findAll = async (): Promise<AssignmentView[]> => {
  const { rows } = await pool.query<AssignmentView>(
    `SELECT
       omi.id,
       o.id   AS outlet_id,
       o.name AS outlet_name,
       mi.id  AS menu_item_id,
       mi.name AS item_name,
       mi.category,
       mi.base_price,
       omi.price_override,
       COALESCE(omi.price_override, mi.base_price) AS effective_price,
       omi.is_available
     FROM outlet_menu_items omi
     JOIN outlets    o  ON o.id  = omi.outlet_id
     JOIN menu_items mi ON mi.id = omi.menu_item_id
     ORDER BY o.name, mi.category, mi.name`
  );
  return rows;
};

export const assign = async (
  outletId: number,
  menuItemId: number,
  priceOverride?: number | null
): Promise<OutletMenuItem> => {
  const { rows } = await pool.query<OutletMenuItem>(
    `INSERT INTO outlet_menu_items (outlet_id, menu_item_id, price_override)
     VALUES ($1, $2, $3)
     ON CONFLICT (outlet_id, menu_item_id)
     DO UPDATE SET price_override = EXCLUDED.price_override, updated_at = NOW()
     RETURNING *`,
    [outletId, menuItemId, priceOverride ?? null]
  );
  return rows[0];
};

export const unassign = async (
  outletId: number,
  menuItemId: number
): Promise<OutletMenuItem | null> => {
  const { rows } = await pool.query<OutletMenuItem>(
    `DELETE FROM outlet_menu_items
     WHERE outlet_id = $1 AND menu_item_id = $2
     RETURNING *`,
    [outletId, menuItemId]
  );
  return rows[0] ?? null;
};
