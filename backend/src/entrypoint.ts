import 'dotenv/config'
import fs from 'fs'
import path from 'path'
import { Pool, PoolClient } from 'pg'

const pool = process.env.DATABASE_URL
  ? new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: { rejectUnauthorized: false },
      max: 20,
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 5_000,
    })
  : new Pool({
      host:     process.env.DB_HOST     || 'localhost',
      port:     parseInt(process.env.DB_PORT || '5432', 10),
      database: process.env.DB_NAME     || 'fnb_hq',
      user:     process.env.DB_USER     || 'postgres',
      password: process.env.DB_PASSWORD || 'postgres',
      max: 20,
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 5_000,
    });

async function migrate(client: PoolClient): Promise<void> {
  await client.query(`
    CREATE TABLE IF NOT EXISTS _migrations (
      id         SERIAL PRIMARY KEY,
      filename   VARCHAR(255) UNIQUE NOT NULL,
      applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `)

  const migrationsDir = path.join(__dirname, 'migrations')
  const files = fs.readdirSync(migrationsDir)
    .filter((f) => f.endsWith('.sql'))
    .sort()

  if (files.length === 0) {
    console.log('migrate: no SQL files found in', migrationsDir)
    return
  }

  for (const file of files) {
    const { rows } = await client.query(
      'SELECT id FROM _migrations WHERE filename = $1',
      [file]
    )
    if (rows.length > 0) {
      console.log('  skip ', file)
      continue
    }
    const sql = fs.readFileSync(path.join(migrationsDir, file), 'utf8')
    await client.query('BEGIN')
    await client.query(sql)
    await client.query('INSERT INTO _migrations (filename) VALUES ($1)', [file])
    await client.query('COMMIT')
    console.log('  apply', file)
  }

  console.log('migrations done')
}

async function seed(client: PoolClient): Promise<void> {
  const { rows: existing } = await client.query('SELECT id FROM outlets LIMIT 1')
  if (existing.length > 0) {
    console.log('seed: data already present, skipping')
    return
  }

  await client.query('BEGIN')

  const outletRes = await client.query<{ id: number; name: string }>(`
    INSERT INTO outlets (name, location) VALUES
      ('Dhaka Central',  'Motijheel, Dhaka'),
      ('Gulshan Lounge', 'Gulshan-2, Dhaka'),
      ('Chittagong Port Cafe', 'Agrabad, Chittagong')
    RETURNING id, name
  `)
  console.log('seeded outlets:', outletRes.rows.map((r) => r.name).join(', '))

  await client.query(`
    INSERT INTO menu_items (name, description, base_price, category) VALUES
      ('Kacchi Biryani',      'Slow-cooked mutton biryani with saffron rice',       320.00, 'Rice'),
      ('Chicken Tehari',      'Spiced chicken rice cooked in ghee',                  180.00, 'Rice'),
      ('Plain Khichuri',      'Lentil and rice comfort dish, best on rainy days',     80.00, 'Rice'),
      ('Beef Bhuna',          'Dry-cooked beef in caramelised onion and spices',     220.00, 'Curry'),
      ('Mutton Rezala',       'Mughal-style white gravy mutton curry',               280.00, 'Curry'),
      ('Shorshe Ilish',       'Hilsa fish in mustard sauce — national favourite',    350.00, 'Fish'),
      ('Chingri Malai Curry', 'Prawns in coconut milk gravy',                        300.00, 'Fish'),
      ('Dal Fry',             'Tempered yellow lentils with fried onion',             60.00, 'Dal'),
      ('Paratha',             'Layered whole-wheat flatbread, pan-fried',             25.00, 'Bread'),
      ('Naan',                'Tandoor-baked leavened flatbread',                     30.00, 'Bread'),
      ('Fuchka',              'Crispy shells filled with tamarind water and potato', 60.00, 'Street'),
      ('Chotpoti',            'Spiced chickpea street snack with egg',               70.00, 'Street'),
      ('Cha (Tea)',            'Strong milk tea brewed with ginger',                  20.00, 'Beverages'),
      ('Borhani',             'Spiced yoghurt drink, classic with biryani',          50.00, 'Beverages'),
      ('Lassi',               'Chilled sweet yoghurt drink',                         60.00, 'Beverages'),
      ('Mishti Doi',          'Sweetened baked yoghurt dessert',                      70.00, 'Desserts'),
      ('Roshogolla',          'Soft cottage-cheese balls in sugar syrup',             80.00, 'Desserts'),
      ('Firni',               'Rose-scented rice pudding served chilled',             90.00, 'Desserts')
  `)

  const outlets = (await client.query<{ id: number }>('SELECT id FROM outlets ORDER BY id')).rows
  const items   = (await client.query<{ id: number }>('SELECT id FROM menu_items ORDER BY id')).rows

  const assignments: string[] = []
  outlets.forEach((o, oi) => {
    const limit = oi === 0 ? items.length : oi === 1 ? 12 : 8
    items.slice(0, limit).forEach((m) => assignments.push(`(${o.id}, ${m.id}, NULL)`))
  })
  await client.query(`
    INSERT INTO outlet_menu_items (outlet_id, menu_item_id, price_override)
    VALUES ${assignments.join(', ')}
    ON CONFLICT DO NOTHING
  `)

  const invRows: string[] = []
  outlets.forEach((o, oi) => {
    const limit = oi === 0 ? items.length : oi === 1 ? 12 : 8
    items.slice(0, limit).forEach((m) => {
      invRows.push(`(${o.id}, ${m.id}, ${40 + Math.floor(Math.random() * 80)})`)
    })
  })
  await client.query(`
    INSERT INTO inventory (outlet_id, menu_item_id, quantity)
    VALUES ${invRows.join(', ')}
    ON CONFLICT DO NOTHING
  `)

  const counterRows = outlets.map((o) => `(${o.id}, 0)`).join(', ')
  await client.query(`
    INSERT INTO receipt_counters (outlet_id, last_seq)
    VALUES ${counterRows}
    ON CONFLICT DO NOTHING
  `)

  await client.query('COMMIT')
  console.log('seed done')
}

async function main() {
  const client = await pool.connect()
  try {
    await migrate(client)
    await seed(client)
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {})
    console.error('startup error:', (err as Error).message)
    process.exit(1)
  } finally {
    client.release()
  }

  require('./server')
}

main()
