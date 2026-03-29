import pool from '../config/database';
import { MenuItem, CreateMenuItemBody, UpdateMenuItemBody } from '../types';

export const findAll = async ({ category }: { category?: string } = {}): Promise<MenuItem[]> => {
  let q = 'SELECT * FROM menu_items';
  const params: string[] = [];
  if (category) {
    params.push(category);
    q += ` WHERE category = $${params.length}`;
  }
  q += ' ORDER BY category, name';
  const { rows } = await pool.query<MenuItem>(q, params);
  return rows;
};

export const findById = async (id: number): Promise<MenuItem | null> => {
  const { rows } = await pool.query<MenuItem>('SELECT * FROM menu_items WHERE id = $1', [id]);
  return rows[0] ?? null;
};

export const create = async ({
  name,
  description,
  base_price,
  category,
}: CreateMenuItemBody): Promise<MenuItem> => {
  const { rows } = await pool.query<MenuItem>(
    `INSERT INTO menu_items (name, description, base_price, category)
     VALUES ($1, $2, $3, $4)
     RETURNING *`,
    [name, description ?? null, base_price, category ?? null]
  );
  return rows[0];
};

export const update = async (id: number, fields: UpdateMenuItemBody): Promise<MenuItem | null> => {
  const { rows } = await pool.query<MenuItem>(
    `UPDATE menu_items
     SET name        = COALESCE($1, name),
         description = COALESCE($2, description),
         base_price  = COALESCE($3, base_price),
         category    = COALESCE($4, category),
         is_active   = COALESCE($5, is_active),
         updated_at  = NOW()
     WHERE id = $6
     RETURNING *`,
    [
      fields.name        ?? null,
      fields.description ?? null,
      fields.base_price  ?? null,
      fields.category    ?? null,
      fields.is_active   ?? null,
      id,
    ]
  );
  return rows[0] ?? null;
};
