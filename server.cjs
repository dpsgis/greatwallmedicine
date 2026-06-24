var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// server.ts
var import_express = __toESM(require("express"), 1);
var import_path = __toESM(require("path"), 1);
var import_vite = require("vite");

// server/db.ts
var import_pg = __toESM(require("pg"), 1);
var import_dotenv = __toESM(require("dotenv"), 1);
import_dotenv.default.config();
var { Pool } = import_pg.default;
var databaseUrl = process.env.DATABASE_URL;
function parseIsConfigured(urlStr) {
  if (!urlStr || typeof urlStr !== "string") return false;
  const trimmed = urlStr.trim();
  if (trimmed === "" || trimmed === "base" || trimmed === "default") return false;
  if (!trimmed.startsWith("postgres://") && !trimmed.startsWith("postgresql://")) return false;
  if (trimmed.includes("[YOUR-PASSWORD]") || trimmed.includes("YOUR-PASSWORD")) return false;
  try {
    const urlObj = new URL(trimmed);
    const host = urlObj.hostname;
    if (host === "base" || host === "default" || !host) {
      return false;
    }
  } catch (e) {
    return false;
  }
  return true;
}
var isConfigured = parseIsConfigured(databaseUrl);
var pool = null;
var useMemoryFallback = !isConfigured;
var SEED_PRODUCTS = [
  {
    id: "gw-medicated-spray",
    name: "Great Wall Medicated Spray",
    tagline: "Instant Therapeutic Cooling & Dispersal",
    description: "A powerful, fast-acting herbal aerosol spray. Rooted in traditional formulation, this spray penetrates deep to disperse blood bruises, soothe inflammation, and relieve local pain on contact.",
    benefits: [
      "Alleviates muscle soreness & aches instantly",
      "Hastens recovery from acute sprains & strains",
      "Promotes micro-circulation to reduce swelling",
      "Non-greasy, convenient fine mist application"
    ],
    ingredients: ["Peppermint oil (Mentha)", "Camphor powder", "Pseudoginseng root", "Eucalyptus leaf extract", "Safflower (Carthamus)"],
    price: 18.5,
    originalPrice: 22,
    category: "external",
    imgUrl: "/src/assets/images/medicated_spray_1781853219636.jpg",
    volume: "100 ml",
    sku: "GW-SP-100"
  },
  {
    id: "gw-pain-killing-medicament",
    name: "Pain Killing Medicament",
    tagline: "Traditional Deep Healing Ointment",
    description: "An advanced warming ointment crafted with meticulous concentration. It penetrates deeply to target stubborn arthritis, muscle fatigue, joint stiffness, and chronic lower back pain.",
    benefits: [
      "Relieves dull, deep aches and chronic pain",
      "Promotes warmth and eases joint stiffness",
      "Rich, slow-absorbing base for soothing massages",
      "Aromatic vapor helps restore vitality and focus"
    ],
    ingredients: ["Methyl salicylate", "Cinnamon bark extract", "Clove bud oil", "Szechuan lovage root (Chuanxiong)", "Frankincense resin"],
    price: 14.99,
    category: "external",
    imgUrl: "/src/assets/images/pain_killing_ointment_1781853232271.jpg",
    volume: "50 g",
    sku: "GW-OINT-50"
  },
  {
    id: "gw-muscle-strong-oil",
    name: "Muscle Strong Medicament Oil",
    tagline: "Vigorous Qi & Blood Circulation Elixir",
    description: "A premium, essential herbal liniment for active muscles and sports therapy. Excellent for pre-activity warmups and post-activity recovery, preventing stagnation and strengthening muscle tendon networks.",
    benefits: [
      "Fortifies ligaments, tendons, and muscular tissues",
      "Prevents post-exercise stiffness and lactic building",
      "Counters dampness and local thermal congestion",
      "A favorite among traditional athletes and practitioners"
    ],
    ingredients: ["Red-rooted Salvia root", "Myrrh extract", "Turmeric root oil", "Safflower oil", "Angelica root extract"],
    price: 19.99,
    originalPrice: 24.5,
    category: "external",
    imgUrl: "/src/assets/images/muscle_strong_oil_1781853247262.jpg",
    volume: "60 ml",
    sku: "GW-MSTRONG-60"
  },
  {
    id: "gw-nourishing-herbal-tonic",
    name: "Great Wall Nourishing Tonic",
    tagline: "Vital Qi & Immune Support Extract",
    description: "A premium, oral tonic formulated to nurture internal energy reserves. It acts gently to replenish natural exhaustion, improve cognitive resilience, and secure the body\u2019s defensive energy shield.",
    benefits: [
      "Restores baseline vigor, chronic tiredness, and mental exhaustion",
      "Supports robust immune function and cellular longevity",
      "Harmonizes spleen, stomach, and cellular metabolic energy",
      "Premium dual-extracted traditional formula"
    ],
    ingredients: ["Red panax ginseng", "Astragalus membranaceus", "Organic goji berry (Lycium)", "Wild licorice root", "Reishi mushroom"],
    price: 32,
    category: "wellness",
    imgUrl: "/src/assets/images/herbal_tonic_1781853260553.jpg",
    volume: "250 ml",
    sku: "GW-TONIC-250"
  }
];
var memoryProducts = [...SEED_PRODUCTS];
var memoryOrders = [];
if (isConfigured) {
  try {
    pool = new Pool({
      connectionString: databaseUrl,
      ssl: {
        rejectUnauthorized: false
      },
      connectionTimeoutMillis: 8e3
    });
    console.log("\u{1F50C} Database Pool initialized successfully.");
  } catch (err) {
    console.error("\u274C Failed to initialize pg Pool:", err);
    useMemoryFallback = true;
  }
} else {
  console.log("\u26A0\uFE0F DATABASE_URL not configured. Running in high-reliability in-memory fallback mode.");
}
async function initializeDatabase() {
  if (useMemoryFallback || !pool) {
    console.log("\u{1F4E6} Database Initialization skipped: Using memory fallback mode.");
    return { success: true, mode: "memory" };
  }
  try {
    const client = await pool.connect();
    console.log("\u26A1 Connected to PostgreSQL. Verifying schemas...");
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
      console.log("\u2139\uFE0F ALTER TABLE column note:", columnErr);
    }
    const productCheck = await client.query("SELECT COUNT(*) FROM products");
    const productCount = parseInt(productCheck.rows[0].count, 10);
    if (productCount === 0) {
      console.log("\u{1F331} Seeding default Great Wall products catalog...");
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
      console.log("\u2705 Seeding completed.");
    }
    client.release();
    return { success: true, mode: "postgresql" };
  } catch (error) {
    console.error("\u274C Failed to connect or initialize Postgres schemas:", error);
    console.warn("\u26A0\uFE0F Switching server to in-memory mode due to database error.");
    useMemoryFallback = true;
    return { success: false, mode: "memory", error: String(error) };
  }
}
function getDatabaseStatus() {
  return {
    configured: isConfigured,
    currentMode: useMemoryFallback ? "memory" : "postgresql",
    connectionUrlMasked: databaseUrl ? databaseUrl.replace(/:([^:@]+)@/, ":****@") : null
  };
}
async function getProducts() {
  if (useMemoryFallback || !pool) {
    return memoryProducts;
  }
  try {
    const res = await pool.query("SELECT * FROM products ORDER BY name ASC");
    return res.rows.map((row) => ({
      id: row.id,
      name: row.name,
      tagline: row.tagline,
      description: row.description,
      benefits: JSON.parse(row.benefits),
      ingredients: JSON.parse(row.ingredients),
      price: parseFloat(row.price),
      originalPrice: row.original_price ? parseFloat(row.original_price) : void 0,
      category: row.category,
      imgUrl: row.img_url,
      volume: row.volume,
      sku: row.sku
    }));
  } catch (error) {
    console.error("getProducts query failed, returning fallback products:", error);
    return memoryProducts;
  }
}
async function createProduct(prod) {
  if (useMemoryFallback || !pool) {
    memoryProducts = [prod, ...memoryProducts.filter((p) => p.id !== prod.id)];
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
    console.error("createProduct database query failed:", error);
    memoryProducts = [prod, ...memoryProducts.filter((p) => p.id !== prod.id)];
    return prod;
  }
}
async function deleteProduct(id) {
  if (useMemoryFallback || !pool) {
    memoryProducts = memoryProducts.filter((p) => p.id !== id);
    return true;
  }
  try {
    await pool.query("DELETE FROM products WHERE id = $1", [id]);
    return true;
  } catch (error) {
    console.error("deleteProduct query failed:", error);
    memoryProducts = memoryProducts.filter((p) => p.id !== id);
    return false;
  }
}
async function getOrderById(id) {
  if (useMemoryFallback || !pool) {
    const o = memoryOrders.find((o2) => o2.id === id);
    return o ? o : null;
  }
  try {
    const res = await pool.query("SELECT * FROM orders WHERE id = $1", [id]);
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
      cancelReason: row.cancel_reason || void 0
    };
  } catch (error) {
    console.error(`getOrderById query failed for ${id}, trying memory backup:`, error);
    const o = memoryOrders.find((o2) => o2.id === id);
    return o ? o : null;
  }
}
async function getOrders() {
  if (useMemoryFallback || !pool) {
    return memoryOrders;
  }
  try {
    const res = await pool.query("SELECT * FROM orders ORDER BY timestamp DESC");
    return res.rows.map((row) => ({
      id: row.id,
      customerInfo: JSON.parse(row.customer_info),
      items: JSON.parse(row.items),
      subtotal: parseFloat(row.subtotal),
      tax: parseFloat(row.tax),
      shipping: parseFloat(row.shipping),
      total: parseFloat(row.total),
      status: row.status,
      timestamp: row.timestamp,
      cancelReason: row.cancel_reason || void 0
    }));
  } catch (error) {
    console.error("getOrders query failed, returning memory orders:", error);
    return memoryOrders;
  }
}
async function createOrder(ord) {
  const status = ord.status || "pending";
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
    console.error("createOrder query failed, trying column-less insert:", error);
    try {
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
      console.error("Fallback createOrder also failed:", innerErr);
    }
    memoryOrders = [fullOrder, ...memoryOrders];
    return fullOrder;
  }
}
async function updateOrderStatus(orderId, status, cancelReason) {
  if (useMemoryFallback || !pool) {
    memoryOrders = memoryOrders.map((o) => o.id === orderId ? { ...o, status, cancelReason: cancelReason || void 0 } : o);
    return true;
  }
  try {
    await pool.query("UPDATE orders SET status = $1, cancel_reason = $2 WHERE id = $3", [status, cancelReason || null, orderId]);
    return true;
  } catch (error) {
    console.error("updateOrderStatus query failed, trying status-only update:", error);
    try {
      await pool.query("UPDATE orders SET status = $1 WHERE id = $2", [status, orderId]);
    } catch (innerErr) {
      console.error("Status-only update failed:", innerErr);
    }
    memoryOrders = memoryOrders.map((o) => o.id === orderId ? { ...o, status, cancelReason: cancelReason || void 0 } : o);
    return false;
  }
}
async function deleteOrder(id) {
  if (useMemoryFallback || !pool) {
    memoryOrders = memoryOrders.filter((o) => o.id !== id);
    return true;
  }
  try {
    await pool.query("DELETE FROM orders WHERE id = $1", [id]);
    return true;
  } catch (error) {
    console.error("deleteOrder query failed:", error);
    memoryOrders = memoryOrders.filter((o) => o.id !== id);
    return false;
  }
}

// server.ts
async function startServer() {
  const app = (0, import_express.default)();
  const PORT = 3e3;
  app.use(import_express.default.json());
  const dbInit = await initializeDatabase();
  console.log(`\u{1F4E1} Database initialization finished. Status: Mode=${dbInit.mode}`);
  app.get("/api/db-status", (req, res) => {
    try {
      const status = getDatabaseStatus();
      res.json({ status: "ok", ...status });
    } catch (err) {
      res.status(500).json({ error: String(err) });
    }
  });
  app.get("/api/products", async (req, res) => {
    try {
      const list = await getProducts();
      res.json(list);
    } catch (err) {
      res.status(500).json({ error: "Failed to retrieve products" });
    }
  });
  app.post("/api/products", async (req, res) => {
    try {
      const prod = req.body;
      if (!prod.name || !prod.price || !prod.category || !prod.sku) {
        return res.status(400).json({ error: "Missing required fields (name, price, category, sku)" });
      }
      if (!prod.id) {
        prod.id = "gw-" + prod.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
      }
      if (!Array.isArray(prod.benefits)) {
        prod.benefits = String(prod.benefits).split(",").map((s) => s.trim()).filter(Boolean);
      }
      if (!Array.isArray(prod.ingredients)) {
        prod.ingredients = String(prod.ingredients).split(",").map((s) => s.trim()).filter(Boolean);
      }
      if (!prod.imgUrl) {
        prod.imgUrl = "/src/assets/images/medicated_spray_1781853219636.jpg";
      }
      const saved = await createProduct(prod);
      res.json({ success: true, product: saved });
    } catch (err) {
      res.status(500).json({ error: String(err) });
    }
  });
  app.delete("/api/products/:id", async (req, res) => {
    try {
      const success = await deleteProduct(req.params.id);
      res.json({ success });
    } catch (err) {
      res.status(500).json({ error: String(err) });
    }
  });
  app.get("/api/orders", async (req, res) => {
    try {
      const orders = await getOrders();
      res.json(orders);
    } catch (err) {
      res.status(500).json({ error: "Failed to retrieve orders" });
    }
  });
  app.get("/api/orders/:id", async (req, res) => {
    try {
      const order = await getOrderById(req.params.id);
      if (!order) {
        return res.status(404).json({ error: "Traditional medicine proposal receipt not found." });
      }
      res.json(order);
    } catch (err) {
      res.status(500).json({ error: "Failed to retrieve order" });
    }
  });
  app.post("/api/orders", async (req, res) => {
    try {
      const orderData = req.body;
      if (!orderData.items || !orderData.customerInfo) {
        return res.status(400).json({ error: "Missing customer info or basket items" });
      }
      if (!orderData.id) {
        orderData.id = `GW-${(/* @__PURE__ */ new Date()).getFullYear()}-${Math.floor(1e5 + Math.random() * 9e5)}`;
      }
      if (!orderData.timestamp) {
        orderData.timestamp = (/* @__PURE__ */ new Date()).toLocaleDateString("en-US", {
          month: "long",
          day: "numeric",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit"
        });
      }
      const created = await createOrder(orderData);
      res.json({ success: true, order: created });
    } catch (err) {
      res.status(500).json({ error: String(err) });
    }
  });
  app.patch("/api/orders/:id/status", async (req, res) => {
    try {
      const { status, isAdmin, cancelReason } = req.body;
      if (!status) {
        return res.status(400).json({ error: "Missing status update" });
      }
      const existing = await getOrderById(req.params.id);
      if (!existing) {
        return res.status(404).json({ error: "Order not found" });
      }
      if (status === "cancelled" && !isAdmin && existing.status !== "pending") {
        return res.status(400).json({
          error: `Cancellation rejected. This traditional medicine proposal is already in '${existing.status}' status and can no longer be cancelled.`
        });
      }
      const success = await updateOrderStatus(req.params.id, status, cancelReason);
      res.json({ success, status, cancelReason });
    } catch (err) {
      res.status(500).json({ error: String(err) });
    }
  });
  app.delete("/api/orders/:id", async (req, res) => {
    try {
      const success = await deleteOrder(req.params.id);
      res.json({ success });
    } catch (err) {
      res.status(500).json({ error: String(err) });
    }
  });
  if (process.env.NODE_ENV !== "production") {
    const vite = await (0, import_vite.createServer)({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distPath = import_path.default.join(process.cwd(), "dist");
    app.use(import_express.default.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(import_path.default.join(distPath, "index.html"));
    });
  }
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`\u{1F680} Back-end running on http://localhost:${PORT}`);
  });
}
startServer();
//# sourceMappingURL=server.cjs.map
