import { Pool } from "pg";
import { SILICONE_PRO_TIER_CENTS } from "@/lib/silicone-pro";

const DEFAULT_URL =
  "postgres://chifaglow:chifaglow@chifaglow_database:5432/chifaglow?sslmode=disable";

function connectionString() {
  if (process.env.DATABASE_URL) return process.env.DATABASE_URL.trim();
  if (process.env.NODE_ENV !== "production") {
    return "postgres://chifaglow:chifaglow@127.0.0.1:5432/chifaglow?sslmode=disable";
  }
  return DEFAULT_URL;
}

let pool: Pool | null = null;
let schemaReady: Promise<void> | null = null;

export function getPool() {
  if (!pool) {
    const url = connectionString();
    pool = new Pool({
      connectionString: url,
      max: 5,
      ssl: /sslmode=require/i.test(url) ? { rejectUnauthorized: false } : false,
    });
  }
  return pool;
}

const SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS products (
  id uuid PRIMARY KEY,
  slug varchar(64) NOT NULL UNIQUE,
  code varchar(64) NOT NULL UNIQUE,
  name_ar varchar(160) NOT NULL,
  name_en varchar(160) NOT NULL,
  tagline_ar varchar(240) NOT NULL DEFAULT '',
  description_ar text NOT NULL DEFAULT '',
  accent varchar(32) NOT NULL DEFAULT 'gold',
  default_price_cents integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS ix_products_slug ON products (slug);
CREATE UNIQUE INDEX IF NOT EXISTS ix_products_code ON products (code);

CREATE TABLE IF NOT EXISTS admin_credentials (
  id smallint PRIMARY KEY CHECK (id = 1),
  username varchar(120) NOT NULL,
  password_hash text NOT NULL,
  email varchar(160) NOT NULL DEFAULT '',
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS team_members (
  id varchar(64) PRIMARY KEY,
  name_ar varchar(120) NOT NULL,
  avatar_color varchar(32) NOT NULL DEFAULT '#38bdf8',
  payout_method varchar(20) NOT NULL DEFAULT 'percentage',
  payout_percentage numeric(8,2),
  payout_fixed_amount numeric(12,2),
  payout_loss_deduction numeric(12,2),
  payout_min_order_target numeric(12,2),
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE team_members ADD COLUMN IF NOT EXISTS payout_method varchar(20) NOT NULL DEFAULT 'percentage';
ALTER TABLE team_members ADD COLUMN IF NOT EXISTS payout_percentage numeric(8,2);
ALTER TABLE team_members ADD COLUMN IF NOT EXISTS payout_fixed_amount numeric(12,2);
ALTER TABLE team_members ADD COLUMN IF NOT EXISTS payout_loss_deduction numeric(12,2);
ALTER TABLE team_members ADD COLUMN IF NOT EXISTS payout_min_order_target numeric(12,2);
INSERT INTO team_members (id, name_ar, avatar_color)
VALUES
  ('mohammed', 'محمد', '#38bdf8'),
  ('store', 'المتجر', '#a78bfa')
ON CONFLICT (id) DO NOTHING;

CREATE TABLE IF NOT EXISTS orders (
  id uuid PRIMARY KEY,
  full_name varchar(120) NOT NULL,
  phone varchar(20) NOT NULL,
  phone_national varchar(20) NOT NULL DEFAULT '',
  city varchar(80) NOT NULL,
  address text,
  quartier varchar(120),
  street varchar(160),
  building varchar(80),
  landmark varchar(160),
  delivery_window varchar(32),
  courier_notes text,
  region_id varchar(32),
  bundle_enabled boolean NOT NULL DEFAULT false,
  secondary_qty integer NOT NULL DEFAULT 1,
  product_slug varchar(64) NOT NULL,
  size_cm integer,
  tier_qty integer NOT NULL,
  tier_price_cents integer NOT NULL,
  cross_sell_slug varchar(64),
  cross_sell_price_cents integer NOT NULL DEFAULT 0,
  upsell_slug varchar(64),
  upsell_price_cents integer NOT NULL DEFAULT 0,
  subtotal_cents integer NOT NULL,
  total_cents integer NOT NULL,
  currency varchar(8) NOT NULL DEFAULT 'MAD',
  status varchar(32) NOT NULL DEFAULT 'pending',
  payment_method varchar(16) NOT NULL DEFAULT 'COD',
  event_id varchar(80) NOT NULL UNIQUE,
  fbp varchar(255),
  fbc varchar(512),
  ttclid varchar(512),
  sccid varchar(512),
  client_ip varchar(64),
  user_agent text,
  landing_url text,
  source varchar(32) NOT NULL DEFAULT 'website',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  confirmed_at timestamptz,
  shipped_at timestamptz,
  delivered_at timestamptz,
  cancelled_at timestamptz,
  meta_livraison_code varchar(80),
  meta_livraison_sent_at timestamptz,
  meta_livraison_ticket_url text,
  carrier varchar(50) DEFAULT 'meta_livraison',
  carrier_status varchar(50),
  carrier_error text,
  carrier_reference varchar(120),
  assigned_team_member_id varchar(64) NOT NULL DEFAULT 'mohammed',
  team_payout_paid boolean NOT NULL DEFAULT false,
  custom_product_name varchar(160)
);
CREATE INDEX IF NOT EXISTS ix_orders_phone ON orders (phone);
CREATE INDEX IF NOT EXISTS ix_orders_status ON orders (status);
CREATE INDEX IF NOT EXISTS ix_orders_carrier ON orders (carrier);
CREATE INDEX IF NOT EXISTS ix_orders_created_at ON orders (created_at);
CREATE INDEX IF NOT EXISTS ix_orders_confirmed_at ON orders (confirmed_at);
CREATE INDEX IF NOT EXISTS ix_orders_meta_livraison_code ON orders (meta_livraison_code);
CREATE UNIQUE INDEX IF NOT EXISTS ix_orders_event_id ON orders (event_id);

CREATE TABLE IF NOT EXISTS order_items (
  id uuid PRIMARY KEY,
  order_id uuid NOT NULL REFERENCES orders(id),
  product_slug varchar(64) NOT NULL,
  role varchar(32) NOT NULL,
  quantity integer NOT NULL,
  unit_price_cents integer NOT NULL,
  line_total_cents integer NOT NULL
);
CREATE INDEX IF NOT EXISTS ix_order_items_order_id ON order_items (order_id);

CREATE TABLE IF NOT EXISTS tracking_events (
  id uuid PRIMARY KEY,
  event_id varchar(80) NOT NULL,
  event_name varchar(64) NOT NULL,
  platform varchar(32) NOT NULL,
  status varchar(32) NOT NULL DEFAULT 'pending',
  detail text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS ix_tracking_events_event_id ON tracking_events (event_id);

CREATE TABLE IF NOT EXISTS page_views (
  id uuid PRIMARY KEY,
  kind varchar(32) NOT NULL,
  product_slug varchar(32),
  path text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS ix_page_views_created_at ON page_views (created_at);
CREATE INDEX IF NOT EXISTS ix_page_views_slug_created ON page_views (product_slug, created_at);

CREATE TABLE IF NOT EXISTS push_subscriptions (
  id uuid PRIMARY KEY,
  endpoint text NOT NULL UNIQUE,
  p256dh text NOT NULL,
  auth text NOT NULL,
  user_agent text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS ix_push_subscriptions_endpoint ON push_subscriptions (endpoint);
`;

const SCHEMA_ALTERS = [
  `ALTER TABLE orders ADD COLUMN IF NOT EXISTS address text`,
  `ALTER TABLE orders ADD COLUMN IF NOT EXISTS size_cm integer`,
  `ALTER TABLE orders ALTER COLUMN address TYPE text USING address::text`,
  `ALTER TABLE orders ADD COLUMN IF NOT EXISTS region_id varchar(32)`,
  `ALTER TABLE orders ALTER COLUMN region_id TYPE varchar(32)`,
  `ALTER TABLE orders ALTER COLUMN full_name TYPE varchar(160)`,
  `ALTER TABLE orders ALTER COLUMN city TYPE varchar(120)`,
  `ALTER TABLE orders ADD COLUMN IF NOT EXISTS quartier varchar(120)`,
  `ALTER TABLE orders ADD COLUMN IF NOT EXISTS street varchar(160)`,
  `ALTER TABLE orders ADD COLUMN IF NOT EXISTS building varchar(80)`,
  `ALTER TABLE orders ADD COLUMN IF NOT EXISTS landmark varchar(160)`,
  `ALTER TABLE orders ADD COLUMN IF NOT EXISTS delivery_window varchar(32)`,
  `ALTER TABLE orders ADD COLUMN IF NOT EXISTS courier_notes text`,
  `ALTER TABLE orders ALTER COLUMN courier_notes TYPE text USING courier_notes::text`,
  `ALTER TABLE orders ADD COLUMN IF NOT EXISTS bundle_enabled boolean DEFAULT false`,
  `ALTER TABLE orders ADD COLUMN IF NOT EXISTS secondary_qty integer DEFAULT 1`,
  `ALTER TABLE orders ALTER COLUMN upsell_price_cents SET DEFAULT 0`,
  `ALTER TABLE orders ALTER COLUMN cross_sell_price_cents SET DEFAULT 0`,
  `ALTER TABLE orders ALTER COLUMN phone_national SET DEFAULT ''`,
  `ALTER TABLE orders ALTER COLUMN currency SET DEFAULT 'MAD'`,
  `ALTER TABLE orders ALTER COLUMN status SET DEFAULT 'pending'`,
  `ALTER TABLE orders ALTER COLUMN payment_method SET DEFAULT 'COD'`,
  `ALTER TABLE orders ADD COLUMN IF NOT EXISTS source varchar(32) DEFAULT 'website'`,
  `ALTER TABLE orders ALTER COLUMN source SET DEFAULT 'website'`,
  `ALTER TABLE orders ALTER COLUMN created_at SET DEFAULT now()`,
  `ALTER TABLE orders ALTER COLUMN updated_at SET DEFAULT now()`,
  `ALTER TABLE orders ADD COLUMN IF NOT EXISTS confirmed_at timestamptz`,
  `ALTER TABLE orders ADD COLUMN IF NOT EXISTS shipped_at timestamptz`,
  `ALTER TABLE orders ADD COLUMN IF NOT EXISTS delivered_at timestamptz`,
  `ALTER TABLE orders ADD COLUMN IF NOT EXISTS cancelled_at timestamptz`,
  `ALTER TABLE orders ADD COLUMN IF NOT EXISTS meta_livraison_code varchar(80)`,
  `ALTER TABLE orders ADD COLUMN IF NOT EXISTS meta_livraison_sent_at timestamptz`,
  `ALTER TABLE orders ADD COLUMN IF NOT EXISTS meta_livraison_ticket_url text`,
  `ALTER TABLE orders ADD COLUMN IF NOT EXISTS shipping_city varchar(160)`,
  `ALTER TABLE orders ADD COLUMN IF NOT EXISTS carrier varchar(50) DEFAULT 'meta_livraison'`,
  `ALTER TABLE orders ADD COLUMN IF NOT EXISTS carrier_status varchar(50)`,
  `ALTER TABLE orders ADD COLUMN IF NOT EXISTS carrier_error text`,
  `ALTER TABLE orders ADD COLUMN IF NOT EXISTS carrier_reference varchar(120)`,
  `ALTER TABLE orders ADD COLUMN IF NOT EXISTS assigned_team_member_id varchar(64) DEFAULT 'mohammed'`,
  `ALTER TABLE orders ADD COLUMN IF NOT EXISTS team_payout_paid boolean NOT NULL DEFAULT false`,
  `ALTER TABLE orders ADD COLUMN IF NOT EXISTS custom_product_name varchar(160)`,
  `UPDATE orders SET team_payout_paid = false WHERE team_payout_paid IS TRUE AND status IS DISTINCT FROM 'delivered'`,
  `ALTER TABLE admin_credentials ADD COLUMN IF NOT EXISTS email varchar(160) NOT NULL DEFAULT ''`,
  `UPDATE orders SET assigned_team_member_id = 'mohammed' WHERE assigned_team_member_id IS NULL OR BTRIM(assigned_team_member_id) = ''`,
  `CREATE INDEX IF NOT EXISTS ix_orders_assigned_team_member_id ON orders (assigned_team_member_id)`,
  `CREATE INDEX IF NOT EXISTS ix_orders_carrier ON orders (carrier)`,
  `CREATE TABLE IF NOT EXISTS page_views (
    id uuid PRIMARY KEY,
    kind varchar(32) NOT NULL,
    product_slug varchar(32),
    path text,
    created_at timestamptz NOT NULL DEFAULT now()
  )`,
  `CREATE INDEX IF NOT EXISTS ix_page_views_created_at ON page_views (created_at)`,
  `CREATE INDEX IF NOT EXISTS ix_page_views_slug_created ON page_views (product_slug, created_at)`,
  `CREATE TABLE IF NOT EXISTS push_subscriptions (
    id uuid PRIMARY KEY,
    endpoint text NOT NULL UNIQUE,
    p256dh text NOT NULL,
    auth text NOT NULL,
    user_agent text,
    created_at timestamptz NOT NULL DEFAULT now()
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS ix_push_subscriptions_endpoint ON push_subscriptions (endpoint)`,
  `CREATE TABLE IF NOT EXISTS city_tarifs (
    id uuid PRIMARY KEY,
    meta_city_id varchar(32) NOT NULL,
    city_name varchar(160) NOT NULL,
    delivery_fee double precision NOT NULL DEFAULT 35,
    refusal_fee double precision NOT NULL DEFAULT 10,
    return_fee double precision NOT NULL DEFAULT 0,
    hub_name varchar(120),
    quick_district_id integer,
    updated_at timestamptz NOT NULL DEFAULT now()
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS ix_city_tarifs_meta_city_id ON city_tarifs (meta_city_id)`,
  `CREATE INDEX IF NOT EXISTS ix_city_tarifs_city_name ON city_tarifs (city_name)`,
  `ALTER TABLE city_tarifs ADD COLUMN IF NOT EXISTS quick_district_id integer`,
  `CREATE INDEX IF NOT EXISTS ix_city_tarifs_quick_district_id ON city_tarifs (quick_district_id)`,
  `ALTER TABLE products ADD COLUMN IF NOT EXISTS code varchar(64)`,
  `ALTER TABLE products ADD COLUMN IF NOT EXISTS default_price_cents integer DEFAULT 0 NOT NULL`,
  `UPDATE products SET code = UPPER(slug) WHERE code IS NULL OR BTRIM(code) = ''`,
  `UPDATE products SET default_price_cents = 19900 WHERE slug IN ('quran', 'music', 'educative', 'taalim') AND (default_price_cents IS NULL OR default_price_cents = 0)`,
  `UPDATE products SET default_price_cents = 14900 WHERE slug = 'kids' AND (default_price_cents IS NULL OR default_price_cents = 0)`,
  `CREATE UNIQUE INDEX IF NOT EXISTS ix_products_code ON products (code)`,
  `ALTER TABLE products ADD COLUMN IF NOT EXISTS quick_product_id integer`,
  `CREATE INDEX IF NOT EXISTS ix_products_quick_product_id ON products (quick_product_id)`,
  `ALTER TABLE products ADD COLUMN IF NOT EXISTS category varchar(32) DEFAULT 'standard' NOT NULL`,
  `ALTER TABLE products ADD COLUMN IF NOT EXISTS is_quick_stock boolean DEFAULT false NOT NULL`,
  `ALTER TABLE products ADD COLUMN IF NOT EXISTS stock_quantity integer DEFAULT 0 NOT NULL`,
  `CREATE INDEX IF NOT EXISTS ix_products_category ON products (category)`,
  `CREATE INDEX IF NOT EXISTS ix_products_is_quick_stock ON products (is_quick_stock)`,
  `CREATE TABLE IF NOT EXISTS delivery_cities (
    id uuid PRIMARY KEY,
    city_key varchar(180) NOT NULL,
    city_name varchar(160) NOT NULL,
    city_name_ar varchar(160) NOT NULL DEFAULT '',
    search_blob varchar(400) NOT NULL DEFAULT '',
    delivery_delay varchar(40),
    quick_delivery_price double precision NOT NULL DEFAULT 0,
    quick_retour_price double precision NOT NULL DEFAULT 0,
    quick_refus_price double precision NOT NULL DEFAULT 0,
    competitor_name varchar(80) NOT NULL DEFAULT 'ناقل بديل',
    competitor_delivery_price double precision,
    competitor_retour_price double precision NOT NULL DEFAULT 15,
    updated_at timestamptz NOT NULL DEFAULT now()
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS ix_delivery_cities_city_key ON delivery_cities (city_key)`,
  `CREATE INDEX IF NOT EXISTS ix_delivery_cities_city_name ON delivery_cities (city_name)`,
  `CREATE INDEX IF NOT EXISTS ix_delivery_cities_search_blob ON delivery_cities (search_blob)`,
  `CREATE INDEX IF NOT EXISTS ix_orders_created_at ON orders (created_at)`,
  `CREATE INDEX IF NOT EXISTS ix_orders_confirmed_at ON orders (confirmed_at)`,
  `CREATE INDEX IF NOT EXISTS ix_orders_meta_livraison_code ON orders (meta_livraison_code)`,
  `ALTER TABLE orders ADD COLUMN IF NOT EXISTS carrier_status varchar(50)`,
  `ALTER TABLE orders ADD COLUMN IF NOT EXISTS gooli_call_proof text`,
  `ALTER TABLE orders ADD COLUMN IF NOT EXISTS dispatched_at timestamptz`,
  `CREATE TABLE IF NOT EXISTS gooli_webhook_events (
    event_id varchar(120) PRIMARY KEY,
    received_at timestamptz NOT NULL DEFAULT now()
  )`,
  `ALTER TABLE orders ADD COLUMN IF NOT EXISTS shipping_cost double precision`,
  `CREATE INDEX IF NOT EXISTS ix_orders_undispatched_status_created ON orders (status, created_at DESC) WHERE COALESCE(BTRIM(meta_livraison_code), '') = ''`,
  `CREATE INDEX IF NOT EXISTS ix_orders_undispatched_confirmed ON orders (confirmed_at) WHERE COALESCE(BTRIM(meta_livraison_code), '') = ''`,
];

const PRODUCT_SEED = [
  {
    slug: "quran",
    code: "USB_QURAN",
    name_ar: "USB القرآن",
    name_en: "USB quran",
    tagline_ar: "مصحف كامل بجودة عالية للدار والسيارة.",
    description_ar: "USB القرآن الكريم — تنفيذ محلي، ليس من مخزون Quick.",
    accent: "gold",
    category: "standard",
    is_quick_stock: false,
    quick_product_id: null as number | null,
    stock_quantity: 999,
    default_price_cents: 19900,
  },
  {
    slug: "taalim",
    code: "USB_TAALIMI",
    name_ar: "USB التعليمي",
    name_en: "USB taalimi",
    tagline_ar: "محتوى تربوي جاهز بدون نت.",
    description_ar: "USB تعليمي — تنفيذ محلي، ليس من مخزون Quick.",
    accent: "emerald",
    category: "standard",
    is_quick_stock: false,
    quick_product_id: null as number | null,
    stock_quantity: 999,
    default_price_cents: 19900,
  },
  {
    slug: "music",
    code: "USB_MOSIQII",
    name_ar: "USB الموسيقى",
    name_en: "USB mosi9ii",
    tagline_ar: "موسيقى جاهزة بلا نت وبلا تقطيعة.",
    description_ar: "USB موسيقى — تنفيذ محلي، ليس من مخزون Quick.",
    accent: "bronze",
    category: "standard",
    is_quick_stock: false,
    quick_product_id: null as number | null,
    stock_quantity: 999,
    default_price_cents: 19900,
  },
  {
    slug: "zit_alfasokh",
    code: "zital2/7513",
    name_ar: "زيت الفسوخ",
    name_en: "zit alfasokh",
    tagline_ar: "مخزون Quick Livraison — خصم تلقائي.",
    description_ar: "زيت الفسوخ من مخزون Quick. المرجع zital2/7513.",
    accent: "gold",
    category: "quick_stock",
    is_quick_stock: true,
    quick_product_id: 5775,
    stock_quantity: 2,
    default_price_cents: 24900,
  },
  {
    slug: "alkhatm_alrijali",
    code: "KH01/7513",
    name_ar: "الخاتم الرجالي",
    name_en: "alkhatm alrijali",
    tagline_ar: "مخزون Quick Livraison — خصم تلقائي.",
    description_ar: "الخاتم الرجالي من مخزون Quick. المرجع KH01/7513.",
    accent: "gold",
    category: "quick_stock",
    is_quick_stock: true,
    quick_product_id: 6005,
    stock_quantity: 79,
    default_price_cents: 29900,
  },
  {
    slug: "almisk_alabyad",
    code: "MSK_01/7513",
    name_ar: "المسك الأبيض",
    name_en: "almisk alabyad",
    tagline_ar: "مخزون Quick Livraison — خصم تلقائي.",
    description_ar: "المسك الأبيض من مخزون Quick. المرجع MSK_01/7513.",
    accent: "gold",
    category: "quick_stock",
    is_quick_stock: true,
    quick_product_id: 6107,
    stock_quantity: 22,
    default_price_cents: 19900,
  },
  {
    slug: "pack-royal-power",
    code: "PACK_ROYAL",
    name_ar: "الباك الملكي المتكامل",
    name_en: "Royal Dual Pack",
    tagline_ar: "زيت التدليك المركز + عسل الطاقة بالأعشاب — طاقة وصلابة طبيعية.",
    description_ar: "الباك الملكي المتكامل: زيت التدليك المركز وعسل الطاقة بالأعشاب. تغليف سري والدفع عند الاستلام.",
    accent: "emerald",
    category: "standard",
    is_quick_stock: false,
    quick_product_id: null as number | null,
    stock_quantity: 999,
    default_price_cents: 19900,
  },
  {
    slug: "royal-honey",
    code: "ROYAL_HONEY",
    name_ar: "عسل الطاقة والجينسنغ الملكي",
    name_en: "Royal Energy Honey",
    tagline_ar: "عسل بالأعشاب والجينسنغ لروتين النشاط اليومي.",
    description_ar: "عسل الطاقة والجينسنغ الملكي مع شحن سري مجاني والدفع عند الاستلام.",
    accent: "gold",
    category: "standard",
    is_quick_stock: false,
    quick_product_id: null as number | null,
    stock_quantity: 999,
    default_price_cents: 14900,
  },
  {
    slug: "royal-oil",
    code: "ROYAL_OIL",
    name_ar: "زيت التدليك والنشاط المركز",
    name_en: "Royal Massage Oil",
    tagline_ar: "زيت تدليك دافئ بملمس خفيف وروتين استعمال بسيط.",
    description_ar: "زيت التدليك والنشاط المركز مع شحن سري مجاني والدفع عند الاستلام.",
    accent: "ember",
    category: "standard",
    is_quick_stock: false,
    quick_product_id: null as number | null,
    stock_quantity: 999,
    default_price_cents: 12900,
  },
  {
    slug: "silicone-pro",
    code: "SILICONE_PRO",
    name_ar: "منتج السيليكون الطبي الفاخر - الإصدار المطور",
    name_en: "Pack Bien-etre S1",
    tagline_ar: "سيليكون طبي آمن وجودة عالية، مع توصيل سري 100%.",
    description_ar: "منتج السيليكون الطبي الفاخر - الإصدار المطور. تغليف سري وغلاف مغلق بالكامل. الدفع عند الاستلام.",
    accent: "gold",
    category: "standard",
    is_quick_stock: false,
    quick_product_id: null as number | null,
    stock_quantity: 999,
    default_price_cents: SILICONE_PRO_TIER_CENTS[1],
  },
] as const;

const ACTIVE_PRODUCT_SLUGS = PRODUCT_SEED.map((product) => product.slug);

const SCHEMA_ALTER_VERSION = 17;
let appliedAlterVersion = 0;

export async function ensureSchema() {
  if (!schemaReady) {
    schemaReady = (async () => {
      const client = await getPool().connect();
      try {
        await client.query(SCHEMA_SQL);
        for (const sql of SCHEMA_ALTERS) {
          try {
            await client.query(sql);
          } catch (err) {
            console.error("schema_alter_skipped", sql, err);
          }
        }
        for (const product of PRODUCT_SEED) {
          await client.query(
            `INSERT INTO products (
               id, slug, code, name_ar, name_en, tagline_ar, description_ar, accent,
               default_price_cents, quick_product_id, category, is_quick_stock, stock_quantity, is_active, created_at
             )
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, true, now())
             ON CONFLICT (slug) DO UPDATE SET
               name_ar = EXCLUDED.name_ar,
               name_en = EXCLUDED.name_en,
               tagline_ar = EXCLUDED.tagline_ar,
               description_ar = EXCLUDED.description_ar,
               accent = EXCLUDED.accent,
               code = EXCLUDED.code,
               default_price_cents = EXCLUDED.default_price_cents,
               quick_product_id = EXCLUDED.quick_product_id,
               category = EXCLUDED.category,
               is_quick_stock = EXCLUDED.is_quick_stock,
               stock_quantity = CASE
                 WHEN EXCLUDED.is_quick_stock AND products.stock_quantity > 0 THEN products.stock_quantity
                 ELSE EXCLUDED.stock_quantity
               END,
               is_active = true`,
            [
              crypto.randomUUID(),
              product.slug,
              product.code,
              product.name_ar,
              product.name_en,
              product.tagline_ar,
              product.description_ar,
              product.accent,
              product.default_price_cents,
              product.quick_product_id,
              product.category,
              product.is_quick_stock,
              product.stock_quantity,
            ],
          );
        }
        await client.query(
          `UPDATE products SET is_active = false WHERE NOT (slug = ANY($1::varchar[]))`,
          [ACTIVE_PRODUCT_SLUGS],
        );
      } finally {
        client.release();
      }
    })().catch((err) => {
      schemaReady = null;
      throw err;
    });
  }
  await schemaReady;
  await ensureOrderAlters();
}

export async function ensureOrderAlters() {
  const client = await getPool().connect();
  try {
    for (const sql of SCHEMA_ALTERS) {
      try {
        await client.query(sql);
      } catch (err) {
        console.error("schema_alter_skipped", sql, err);
      }
    }
    appliedAlterVersion = SCHEMA_ALTER_VERSION;
  } finally {
    client.release();
  }
}
