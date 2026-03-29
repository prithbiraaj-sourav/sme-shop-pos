import 'dotenv/config'
import { Pool } from 'pg'

async function seed(): Promise<void> {
  const pool = new Pool({
    host:     process.env.DB_HOST     || 'localhost',
    port:     parseInt(process.env.DB_PORT || '5432', 10),
    database: process.env.DB_NAME     || 'fnb_hq',
    user:     process.env.DB_USER     || 'postgres',
    password: process.env.DB_PASSWORD || 'postgres',
  })

  const client = await pool.connect()

  try {
    await client.query('BEGIN')

    const outletRes = await client.query<{ id: number; name: string }>(`
      INSERT INTO outlets (name, location) VALUES
        ('Central Kitchen', 'HQ Building, Floor 1'),
        ('Skyline Café',    'Tower B, Ground Floor'),
        ('Harbor Bistro',   'Waterfront Mall, Level 2')
      ON CONFLICT DO NOTHING
      RETURNING id, name
    `)
    console.log('Outlets:', outletRes.rows.map((r) => r.name).join(', ') || 'already seeded')

    const menuRes = await client.query<{ id: number; name: string }>(`
      INSERT INTO menu_items (name, description, base_price, category) VALUES
        ('Nasi Lemak',         'Coconut rice with sambal, egg and anchovies', 12.00, 'Rice'),
        ('Chicken Burger',     'Grilled chicken patty with lettuce and mayo',  15.50, 'Burgers'),
        ('Teh Tarik',          'Pulled milk tea, Malaysian style',               4.00, 'Beverages'),
        ('Mee Goreng',         'Spicy stir-fried noodles',                      11.00, 'Noodles'),
        ('Roti Canai',         'Flaky flatbread served with dal curry',          5.50, 'Breads'),
        ('Cendol',             'Shaved ice dessert with coconut milk',           6.00, 'Desserts'),
        ('Satay (10 pcs)',     'Grilled marinated skewers with peanut sauce',   18.00, 'Grills'),
        ('Fresh Orange Juice', 'Freshly squeezed orange juice',                  8.00, 'Beverages')
      ON CONFLICT DO NOTHING
      RETURNING id, name
    `)
    console.log('Menu items:', menuRes.rows.map((r) => r.name).join(', ') || 'already seeded')

    const outlets = (await client.query<{ id: number }>('SELECT id FROM outlets ORDER BY id')).rows
    const items   = (await client.query<{ id: number }>('SELECT id FROM menu_items ORDER BY id')).rows

    if (outlets.length && items.length) {
      const assignments: string[] = []
      outlets.forEach((o, oi) => {
        const limit = oi === 0 ? items.length : oi === 1 ? 6 : 4
        items.slice(0, limit).forEach((m) => {
          assignments.push(`(${o.id}, ${m.id}, NULL)`)
        })
      })

      await client.query(`
        INSERT INTO outlet_menu_items (outlet_id, menu_item_id, price_override)
        VALUES ${assignments.join(', ')}
        ON CONFLICT DO NOTHING
      `)

      const invRows: string[] = []
      outlets.forEach((o, oi) => {
        const limit = oi === 0 ? items.length : oi === 1 ? 6 : 4
        items.slice(0, limit).forEach((m) => {
          invRows.push(`(${o.id}, ${m.id}, ${50 + Math.floor(Math.random() * 100)})`)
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

      console.log('Assignments, inventory, and counters seeded.')
    }

    await client.query('COMMIT')
    console.log('Seed complete.')
  } catch (err) {
    await client.query('ROLLBACK')
    console.error('Seed failed:', (err as Error).message)
    process.exit(1)
  } finally {
    client.release()
    await pool.end()
  }
}

seed()
