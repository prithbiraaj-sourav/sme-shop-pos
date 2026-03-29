import pool from '../config/database';
import { Outlet, CreateOutletBody, UpdateOutletBody } from '../types';

export const findAll = async (): Promise<Outlet[]> => {
  const { rows } = await pool.query<Outlet>('SELECT * FROM outlets ORDER BY id');
  return rows;
};

export const findById = async (id: number): Promise<Outlet | null> => {
  const { rows } = await pool.query<Outlet>('SELECT * FROM outlets WHERE id = $1', [id]);
  return rows[0] ?? null;
};

export const create = async ({ name, location }: CreateOutletBody): Promise<Outlet> => {
  const { rows } = await pool.query<Outlet>(
    `INSERT INTO outlets (name, location) VALUES ($1, $2) RETURNING *`,
    [name, location ?? null]
  );
  await pool.query(
    `INSERT INTO receipt_counters (outlet_id, last_seq) VALUES ($1, 0) ON CONFLICT DO NOTHING`,
    [rows[0].id]
  );
  return rows[0];
};

export const update = async (id: number, fields: UpdateOutletBody): Promise<Outlet | null> => {
  const { rows } = await pool.query<Outlet>(
    `UPDATE outlets
     SET name      = COALESCE($1, name),
         location  = COALESCE($2, location),
         is_active = COALESCE($3, is_active),
         updated_at = NOW()
     WHERE id = $4
     RETURNING *`,
    [fields.name ?? null, fields.location ?? null, fields.is_active ?? null, id]
  );
  return rows[0] ?? null;
};
