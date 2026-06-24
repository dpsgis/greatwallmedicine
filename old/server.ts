import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import {
  initializeDatabase,
  getDatabaseStatus,
  getProducts,
  createProduct,
  deleteProduct,
  getOrders,
  getOrderById,
  createOrder,
  updateOrderStatus,
  deleteOrder
} from './server/db';


async function startServer() {
  const app = express();
  const PORT = 3000;

  // JSON Body Parser
  app.use(express.json());

  // Initialize DB connection and schema check on startup
  const dbInit = await initializeDatabase();
  console.log(`📡 Database initialization finished. Status: Mode=${dbInit.mode}`);

  // --- API ROUTES ---

  // Database Connection Status Information
  app.get('/api/db-status', (req, res) => {
    try {
      const status = getDatabaseStatus();
      res.json({ status: 'ok', ...status });
    } catch (err) {
      res.status(500).json({ error: String(err) });
    }
  });

  // Get Products List
  app.get('/api/products', async (req, res) => {
    try {
      const list = await getProducts();
      res.json(list);
    } catch (err) {
      res.status(500).json({ error: 'Failed to retrieve products' });
    }
  });

  // Create or Update Product
  app.post('/api/products', async (req, res) => {
    try {
      const prod = req.body;
      if (!prod.name || !prod.price || !prod.category || !prod.sku) {
        return res.status(400).json({ error: 'Missing required fields (name, price, category, sku)' });
      }

      // Generate simple ID if none exists
      if (!prod.id) {
        prod.id = 'gw-' + prod.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
      }

      // Format ingredients and benefits lists precisely
      if (!Array.isArray(prod.benefits)) {
        prod.benefits = String(prod.benefits).split(',').map(s => s.trim()).filter(Boolean);
      }
      if (!Array.isArray(prod.ingredients)) {
        prod.ingredients = String(prod.ingredients).split(',').map(s => s.trim()).filter(Boolean);
      }

      // Default URL if empty
      if (!prod.imgUrl) {
        prod.imgUrl = '/src/assets/images/medicated_spray_1781853219636.jpg';
      }

      const saved = await createProduct(prod);
      res.json({ success: true, product: saved });
    } catch (err) {
      res.status(500).json({ error: String(err) });
    }
  });

  // Delete Product
  app.delete('/api/products/:id', async (req, res) => {
    try {
      const success = await deleteProduct(req.params.id);
      res.json({ success });
    } catch (err) {
      res.status(500).json({ error: String(err) });
    }
  });

  // Get Orders
  app.get('/api/orders', async (req, res) => {
    try {
      const orders = await getOrders();
      res.json(orders);
    } catch (err) {
      res.status(500).json({ error: 'Failed to retrieve orders' });
    }
  });

  // Get Single Order By ID
  app.get('/api/orders/:id', async (req, res) => {
    try {
      const order = await getOrderById(req.params.id);
      if (!order) {
        return res.status(404).json({ error: 'Traditional medicine proposal receipt not found.' });
      }
      res.json(order);
    } catch (err) {
      res.status(500).json({ error: 'Failed to retrieve order' });
    }
  });

  // Create Order
  app.post('/api/orders', async (req, res) => {
    try {
      const orderData = req.body;
      if (!orderData.items || !orderData.customerInfo) {
        return res.status(400).json({ error: 'Missing customer info or basket items' });
      }

      // Generate sequential traditional-looking ID if missing
      if (!orderData.id) {
        orderData.id = `GW-${new Date().getFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`;
      }

      if (!orderData.timestamp) {
        orderData.timestamp = new Date().toLocaleDateString('en-US', {
          month: 'long', day: 'numeric', year: 'numeric',
          hour: '2-digit', minute: '2-digit'
        });
      }

      const created = await createOrder(orderData);
      res.json({ success: true, order: created });
    } catch (err) {
      res.status(500).json({ error: String(err) });
    }
  });

  // Update Order Status ('pending' | 'confirmed' | 'completed' | 'cancelled')
  app.patch('/api/orders/:id/status', async (req, res) => {
    try {
      const { status, isAdmin, cancelReason } = req.body;
      if (!status) {
        return res.status(400).json({ error: 'Missing status update' });
      }

      const existing = await getOrderById(req.params.id);
      if (!existing) {
        return res.status(404).json({ error: 'Order not found' });
      }

      // Secure restriction: If cancellation is requested, but the order is already confirmed, completed, or already cancelled
      // However, permit this if the request is originating from the Administrator console (isAdmin is true)
      if (status === 'cancelled' && !isAdmin && existing.status !== 'pending') {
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

  // Delete Order Record
  app.delete('/api/orders/:id', async (req, res) => {
    try {
      const success = await deleteOrder(req.params.id);
      res.json({ success });
    } catch (err) {
      res.status(500).json({ error: String(err) });
    }
  });


  // --- VITE MIDDLEWARE INTERACTION ---

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    // Let Vite manage development requests
    app.use(vite.middlewares);
  } else {
    // Production statics
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`🚀 Back-end running on http://localhost:${PORT}`);
  });
}

startServer();
