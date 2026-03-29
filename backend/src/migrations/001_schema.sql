-- Outlets table: each physical F&B location
CREATE TABLE IF NOT EXISTS outlets (
  id          SERIAL PRIMARY KEY,
  name        VARCHAR(120) NOT NULL,
  location    VARCHAR(255),
  is_active   BOOLEAN NOT NULL DEFAULT TRUE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Master menu items owned by HQ
CREATE TABLE IF NOT EXISTS menu_items (
  id          SERIAL PRIMARY KEY,
  name        VARCHAR(120) NOT NULL,
  description TEXT,
  base_price  NUMERIC(10, 2) NOT NULL CHECK (base_price >= 0),
  category    VARCHAR(80),
  is_active   BOOLEAN NOT NULL DEFAULT TRUE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Assignment of menu items to outlets, with optional price override
CREATE TABLE IF NOT EXISTS outlet_menu_items (
  id              SERIAL PRIMARY KEY,
  outlet_id       INTEGER NOT NULL REFERENCES outlets(id) ON DELETE CASCADE,
  menu_item_id    INTEGER NOT NULL REFERENCES menu_items(id) ON DELETE CASCADE,
  price_override  NUMERIC(10, 2) CHECK (price_override >= 0),
  is_available    BOOLEAN NOT NULL DEFAULT TRUE,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (outlet_id, menu_item_id)
);

-- Inventory tracked per outlet per menu item
CREATE TABLE IF NOT EXISTS inventory (
  id            SERIAL PRIMARY KEY,
  outlet_id     INTEGER NOT NULL REFERENCES outlets(id) ON DELETE CASCADE,
  menu_item_id  INTEGER NOT NULL REFERENCES menu_items(id) ON DELETE CASCADE,
  quantity      INTEGER NOT NULL DEFAULT 0 CHECK (quantity >= 0),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (outlet_id, menu_item_id)
);

-- Sales receipts per outlet
CREATE TABLE IF NOT EXISTS sales (
  id              SERIAL PRIMARY KEY,
  outlet_id       INTEGER NOT NULL REFERENCES outlets(id) ON DELETE RESTRICT,
  receipt_number  VARCHAR(30) NOT NULL,
  total_amount    NUMERIC(10, 2) NOT NULL DEFAULT 0,
  notes           TEXT,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (outlet_id, receipt_number)
);

-- Individual line items within a sale
CREATE TABLE IF NOT EXISTS sale_items (
  id            SERIAL PRIMARY KEY,
  sale_id       INTEGER NOT NULL REFERENCES sales(id) ON DELETE CASCADE,
  menu_item_id  INTEGER NOT NULL REFERENCES menu_items(id) ON DELETE RESTRICT,
  quantity      INTEGER NOT NULL CHECK (quantity > 0),
  unit_price    NUMERIC(10, 2) NOT NULL CHECK (unit_price >= 0),
  subtotal      NUMERIC(10, 2) GENERATED ALWAYS AS (quantity * unit_price) STORED,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Per-outlet receipt counter for sequential numbering
CREATE TABLE IF NOT EXISTS receipt_counters (
  outlet_id   INTEGER PRIMARY KEY REFERENCES outlets(id) ON DELETE CASCADE,
  last_seq    INTEGER NOT NULL DEFAULT 0
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_outlet_menu_items_outlet   ON outlet_menu_items(outlet_id);
CREATE INDEX IF NOT EXISTS idx_outlet_menu_items_item     ON outlet_menu_items(menu_item_id);
CREATE INDEX IF NOT EXISTS idx_inventory_outlet           ON inventory(outlet_id);
CREATE INDEX IF NOT EXISTS idx_inventory_menu_item        ON inventory(menu_item_id);
CREATE INDEX IF NOT EXISTS idx_sales_outlet               ON sales(outlet_id);
CREATE INDEX IF NOT EXISTS idx_sales_created_at           ON sales(created_at);
CREATE INDEX IF NOT EXISTS idx_sale_items_sale            ON sale_items(sale_id);
CREATE INDEX IF NOT EXISTS idx_sale_items_menu_item       ON sale_items(menu_item_id);
