import pg from 'pg';
import dotenv from 'dotenv';
import { Product, Order } from '../src/types';

dotenv.config();

const { Pool } = pg;

const databaseUrl = process.env.DATABASE_URL;

function parseIsConfigured(urlStr: string | undefined): boolean {
  if (!urlStr || typeof urlStr !== 'string') return false;
  const trimmed = urlStr.trim();
  if (trimmed === '' || trimmed === 'base' || trimmed === 'default') return false;
  if (!trimmed.startsWith('postgres://') && !trimmed.startsWith('postgresql://')) return false;
  if (trimmed.includes('[YOUR-PASSWORD]') || trimmed.includes('YOUR-PASSWORD')) return false;
  
  try {
    const urlObj = new URL(trimmed);
    const host = urlObj.hostname;
    if (host === 'base' || host === 'default' || !host) {
      return false;
    }
  } catch (e) {
    return false;
  }
  
  return true;
}

const isConfigured = parseIsConfigured(databaseUrl);

let pool: pg.Pool | null = null;
let useMemoryFallback = !isConfigured;

// Default Seed Products (from Great Wall Traditional Medicine)
const SEED_PRODUCTS: Product[] = [
  {
    id: 'gw-medicated-spray',
    name: 'Great Wall Medicated Spray',
    tagline: 'Instant Therapeutic Cooling & Dispersal',
    description: 'A powerful, fast-acting herbal aerosol spray. Rooted in traditional formulation, this spray penetrates deep to disperse blood bruises, soothe inflammation, and relieve local pain on contact.',
    benefits: [
      'Alleviates muscle soreness & aches instantly',
      'Hastens recovery from acute sprains & strains',
      'Promotes micro-circulation to reduce swelling',
      'Non-greasy, convenient fine mist application'
    ],
    ingredients: ['Peppermint oil (Mentha)', 'Camphor powder', 'Pseudoginseng root', 'Eucalyptus leaf extract', 'Safflower (Carthamus)'],
    price: 18.50,
    originalPrice: 22.00,
    category: 'external',
    imgUrl: '/src/assets/images/medicated_spray_1781853219636.jpg',
    volume: '100 ml',
    sku: 'GW-SP-100'
  },
  {
    id: 'gw-pain-killing-medicament',
    name: 'Pain Killing Medicament',
    tagline: 'Traditional Deep Healing Ointment',
    description: 'An advanced warming ointment crafted with meticulous concentration. It penetrates deeply to target stubborn arthritis, muscle fatigue, joint stiffness, and chronic lower back pain.',
    benefits: [
      'Relieves dull, deep aches and chronic pain',
      'Promotes warmth and eases joint stiffness',
      'Rich, slow-absorbing base for soothing massages',
      'Aromatic vapor helps restore vitality and focus'
    ],
    ingredients: ['Methyl salicylate', 'Cinnamon bark extract', 'Clove bud oil', 'Szechuan lovage root (Chuanxiong)', 'Frankincense resin'],
    price: 14.99,
    category: 'external',
    imgUrl: '/src/assets/images/pain_killing_ointment_1781853232271.jpg',
    volume: '50 g',
    sku: 'GW-OINT-50'
  },
  {
    id: 'gw-muscle-strong-oil',
    name: 'Muscle Strong Medicament Oil',
    tagline: 'Vigorous Qi & Blood Circulation Elixir',
    description: 'A premium, essential herbal liniment for active muscles and sports therapy. Excellent for pre-activity warmups and post-activity recovery, preventing stagnation and strengthening muscle tendon networks.',
    benefits: [
      'Fortifies ligaments, tendons, and muscular tissues',
      'Prevents post-exercise stiffness and lactic building',
      'Counters dampness and local thermal congestion',
      'A favorite among traditional athletes and practitioners'
    ],
    ingredients: ['Red-rooted Salvia root', 'Myrrh extract', 'Turmeric root oil', 'Safflower oil', 'Angelica root extract'],
    price: 19.99,
    originalPrice: 24.50,
    category: 'external',
    imgUrl: '/src/assets/images/muscle_strong_oil_1781853247262.jpg',
    volume: '60 ml',
    sku: 'GW-MSTRONG-60'
  },
  {
    id: 'gw-nourishing-herbal-tonic',
    name: 'Great Wall Nourishing Tonic',
    tagline: 'Vital Qi & Immune Support Extract',
    description: 'A premium, oral tonic formulated to nurture internal energy reserves. It acts gently to replenish natural exhaustion, improve cognitive resilience, and secure the body’s defensive energy shield.',
    benefits: [
      'Restores baseline vigor, chronic tiredness, and mental exhaustion',
      'Supports robust immune function and cellular longevity',
      'Harmonizes spleen, stomach, and cellular metabolic energy',
      'Premium dual-extracted traditional formula'
    ],
    ingredients: ['Red panax ginseng', 'Astragalus membranaceus', 'Organic goji berry (Lycium)', 'Wild licorice root', 'Reishi mushroom'],
    price: 32.00,
    category: 'wellness',
    imgUrl: '/src/assets/images/herbal_tonic_1781853260553.jpg',
    volume: '250 ml',
    sku: 'GW-TONIC-250'
  }
];

// Memory Stores for fallback
let memoryProducts: Product[] = [...SEED_PRODUCTS];
let memoryOrders: Order[] = [];

if (isConfigured) {
  try {
    pool = new Pool({
      connectionString: databaseUrl,
      ssl: {
        rejectUnauthorized: false
      },
      connectionTimeoutMillis: 8000
    });
    console.log('🔌 Database Pool initialized successfully.');
  } catch (err) {
    console.error('❌ Failed to initialize pg Pool:', err);
    useMemoryFallback = true;
  }
} else {
  console.log('⚠️ DATABASE_URL not configured. Running in high-reliability in-memory fallback mode.');
}

// Ensure database tables exist and are seeded
export async function initializeDatabase() {
  if (useMemoryFallback || !pool) {
    console.log('📦 Database Initialization skipped: Using memory fallback mode.');
    return { success: true, mode: 'memory' };
  }

  try {
    const client = await pool.connect();
    console.log('⚡ Connected to PostgreSQL. Verifying schemas...');

    // Products table
    await client.query(`
      CREATE TABLE IF NOT EXISTS products (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        tagline TEXT,
        description TEXT,
        benefits TEXT NOT NULL,
        ingredients TEXT NOT NULL,
        price NUMERIC NOT NULL,
        original_price NUMERIC,
        category TEXT NOT NULL,
        img_url TEXT NOT NULL,
        volume TEXT NOT NULL,
        sku TEXT NOT NULL
      );
    `);

    // Orders table
    await client.query(`
      CREATE TABLE IF NOT EXISTS orders (
        id TEXT PRIMARY KEY,
        customer_info TEXT NOT NULL,
        items TEXT NOT NULL,
        subtotal NUMERIC NOT NULL,
        tax NUMERIC NOT NULL,
        shipping NUMERIC NOT NULL,
        total NUMERIC NOT NULL,
        status TEXT NOT NULL DEFAULT 'pending',
        timestamp TEXT NOT NULL
      );
    `);

    try {
      await client.query(`ALTER TABLE orders ADD COLUMN IF NOT EXISTS cancel_reason TEXT;`);
    } catch (columnErr) {
      console.log('ℹ️ ALTER TABLE column note:', columnErr);
    }

    // Seed checking
    const productCheck = await client.query('SELECT COUNT(*) FROM products');
    const productCount = parseInt(productCheck.rows[0].count, 10);

    if (productCount === 0) {
      console.log('🌱 Seeding default Great Wall products catalog...');
      for (const prod of SEED_PRODUCTS) {
        await client.query(`
          INSERT INTO products (id, name, tagline, description, benefits, ingredients, price, original_price, category, img_url, volume, sku)
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
        `, [
          prod.id,
          prod.name,
          prod.tagline,
          prod.description,
          JSON.stringify(prod.benefits),
          JSON.stringify(prod.ingredients),
          prod.price,
          prod.originalPrice || null,
          prod.category,
          prod.imgUrl,
          prod.volume,
          prod.sku
        ]);
      }
      console.log('✅ Seeding completed.');
    }

    client.release();
    return { success: true, mode: 'postgresql' };
  } catch (error) {
    console.error('❌ Failed to connect or initialize Postgres schemas:', error);
    console.warn('⚠️ Switching server to in-memory mode due to database error.');
    useMemoryFallback = true;
    return { success: false, mode: 'memory', error: String(error) };
  }
}

// DB state helper for UI dashboard
export function getDatabaseStatus() {
  return {
    configured: isConfigured,
    currentMode: useMemoryFallback ? 'memory' : 'postgresql',
    connectionUrlMasked: databaseUrl ? databaseUrl.replace(/:([^:@]+)@/, ':****@') : null
  };
}

// Core Product operations
export async function getProducts(): Promise<Product[]> {
  if (useMemoryFallback || !pool) {
    return memoryProducts;
  }

  try {
    const res = await pool.query('SELECT * FROM products ORDER BY name ASC');
    return res.rows.map(row => ({
      id: row.id,
      name: row.name,
      tagline: row.tagline,
      description: row.description,
      benefits: JSON.parse(row.benefits),
      ingredients: JSON.parse(row.ingredients),
      price: parseFloat(row.price),
      originalPrice: row.original_price ? parseFloat(row.original_price) : undefined,
      category: row.category as any,
      imgUrl: row.img_url,
      volume: row.volume,
      sku: row.sku
    }));
  } catch (error) {
    console.error('getProducts query failed, returning fallback products:', error);
    return memoryProducts;
  }
}

export async function createProduct(prod: Product): Promise<Product> {
  if (useMemoryFallback || !pool) {
    // Add to memory list
    memoryProducts = [prod, ...memoryProducts.filter(p => p.id !== prod.id)];
    return prod;
  }

  try {
    await pool.query(`
      INSERT INTO products (id, name, tagline, description, benefits, ingredients, price, original_price, category, img_url, volume, sku)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
      ON CONFLICT (id) DO UPDATE SET
        name = $2, tagline = $3, description = $4, benefits = $5, ingredients = $6,
        price = $7, original_price = $8, category = $9, img_url = $10, volume = $11, sku = $12
    `, [
      prod.id,
      prod.name,
      prod.tagline,
      prod.description,
      JSON.stringify(prod.benefits),
      JSON.stringify(prod.ingredients),
      prod.price,
      prod.originalPrice || null,
      prod.category,
      prod.imgUrl,
      prod.volume,
      prod.sku
    ]);
    return prod;
  } catch (error) {
    console.error('createProduct database query failed:', error);
    // Write to memory too
    memoryProducts = [prod, ...memoryProducts.filter(p => p.id !== prod.id)];
    return prod;
  }
}

export async function deleteProduct(id: string): Promise<boolean> {
  if (useMemoryFallback || !pool) {
    memoryProducts = memoryProducts.filter(p => p.id !== id);
    return true;
  }

  try {
    await pool.query('DELETE FROM products WHERE id = $1', [id]);
    return true;
  } catch (error) {
    console.error('deleteProduct query failed:', error);
    memoryProducts = memoryProducts.filter(p => p.id !== id);
    return false;
  }
}

// Core Order Operations
export async function getOrderById(id: string): Promise<(Order & { status: string }) | null> {
  if (useMemoryFallback || !pool) {
    const o = memoryOrders.find(o => o.id === id);
    return o ? o as any : null;
  }

  try {
    const res = await pool.query('SELECT * FROM orders WHERE id = $1', [id]);
    if (res.rows.length === 0) return null;
    const row = res.rows[0];
    return {
      id: row.id,
      customerInfo: JSON.parse(row.customer_info),
      items: JSON.parse(row.items),
      subtotal: parseFloat(row.subtotal),
      tax: parseFloat(row.tax),
      shipping: parseFloat(row.shipping),
      total: parseFloat(row.total),
      status: row.status,
      timestamp: row.timestamp,
      cancelReason: row.cancel_reason || undefined
    };
  } catch (error) {
    console.error(`getOrderById query failed for ${id}, trying memory backup:`, error);
    const o = memoryOrders.find(o => o.id === id);
    return o ? o as any : null;
  }
}

export async function getOrders(): Promise<(Order & { status: string })[]> {
  if (useMemoryFallback || !pool) {
    return memoryOrders as any;
  }

  try {
    const res = await pool.query('SELECT * FROM orders ORDER BY timestamp DESC');
    return res.rows.map(row => ({
      id: row.id,
      customerInfo: JSON.parse(row.customer_info),
      items: JSON.parse(row.items),
      subtotal: parseFloat(row.subtotal),
      tax: parseFloat(row.tax),
      shipping: parseFloat(row.shipping),
      total: parseFloat(row.total),
      status: row.status,
      timestamp: row.timestamp,
      cancelReason: row.cancel_reason || undefined
    }));
  } catch (error) {
    console.error('getOrders query failed, returning memory orders:', error);
    return memoryOrders as any;
  }
}

export async function createOrder(ord: Order & { status?: string }): Promise<Order> {
  const status = ord.status || 'pending';
  const fullOrder = { ...ord, status };

  if (useMemoryFallback || !pool) {
    memoryOrders = [fullOrder, ...memoryOrders];
    return fullOrder;
  }

  try {
    await pool.query(`
      INSERT INTO orders (id, customer_info, items, subtotal, tax, shipping, total, status, timestamp, cancel_reason)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
    `, [
      ord.id,
      JSON.stringify(ord.customerInfo),
      JSON.stringify(ord.items),
      ord.subtotal,
      ord.tax,
      ord.shipping,
      ord.total,
      status,
      ord.timestamp,
      ord.cancelReason || null
    ]);
    return fullOrder;
  } catch (error) {
    console.error('createOrder query failed, trying column-less insert:', error);
    try {
      // Fallback insert if column add list had issue
      await pool.query(`
        INSERT INTO orders (id, customer_info, items, subtotal, tax, shipping, total, status, timestamp)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      `, [
        ord.id,
        JSON.stringify(ord.customerInfo),
        JSON.stringify(ord.items),
        ord.subtotal,
        ord.tax,
        ord.shipping,
        ord.total,
        status,
        ord.timestamp
      ]);
    } catch (innerErr) {
      console.error('Fallback createOrder also failed:', innerErr);
    }
    memoryOrders = [fullOrder, ...memoryOrders];
    return fullOrder;
  }
}

export async function updateOrderStatus(orderId: string, status: string, cancelReason?: string | null): Promise<boolean> {
  if (useMemoryFallback || !pool) {
    memoryOrders = memoryOrders.map(o => o.id === orderId ? { ...o, status, cancelReason: cancelReason || undefined } : o);
    return true;
  }

  try {
    await pool.query('UPDATE orders SET status = $1, cancel_reason = $2 WHERE id = $3', [status, cancelReason || null, orderId]);
    return true;
  } catch (error) {
    console.error('updateOrderStatus query failed, trying status-only update:', error);
    try {
      await pool.query('UPDATE orders SET status = $1 WHERE id = $2', [status, orderId]);
    } catch (innerErr) {
      console.error('Status-only update failed:', innerErr);
    }
    memoryOrders = memoryOrders.map(o => o.id === orderId ? { ...o, status, cancelReason: cancelReason || undefined } : o);
    return false;
  }
}

export async function deleteOrder(id: string): Promise<boolean> {
  if (useMemoryFallback || !pool) {
    memoryOrders = memoryOrders.filter(o => o.id !== id);
    return true;
  }

  try {
    await pool.query('DELETE FROM orders WHERE id = $1', [id]);
    return true;
  } catch (error) {
    console.error('deleteOrder query failed:', error);
    memoryOrders = memoryOrders.filter(o => o.id !== id);
    return false;
  }
}
