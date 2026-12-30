import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { config } from './config.js';
import { dbStore } from './database.js';
import { authorizePayment } from './paymentService.js';
import { generateInvoicePdf, sendInvoiceEmail } from './invoiceService.js';

const app = express();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const generateId = (prefix) => `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`;

const createToken = (user) => jwt.sign({
  id: user.id,
  email: user.email,
  role: user.role,
}, config.jwtSecret, { expiresIn: '7d' });

const sanitizeUser = (user) => {
  if (!user) return null;
  const safeUser = { ...user };
  delete safeUser.password;
  return safeUser;
};

const verifyToken = (req, res, next) => {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;

  if (!token) {
    return res.status(401).json({ message: 'Authentication token missing.' });
  }

  try {
    const decoded = jwt.verify(token, config.jwtSecret);
    req.user = decoded;
    next();
  } catch {
    return res.status(401).json({ message: 'Authentication token invalid.' });
  }
};

const requireAdmin = (req, res, next) => {
  if (req.user?.role !== 'admin') {
    return res.status(403).json({ message: 'Administrator access required.' });
  }

  next();
};

const asyncRoute = (handler) => (req, res, next) => {
  Promise.resolve(handler(req, res, next)).catch(next);
};

const readDb = async () => {
  const [products, users, orders] = await Promise.all([
    dbStore.getProducts(),
    dbStore.getUsers(),
    dbStore.getOrders(),
  ]);
  return { products, users, orders };
};

const writeDb = async (db) => dbStore.saveAll(db);

const ORDER_STATUSES = new Set(['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled']);

const parseNonNegativeNumber = (value, fallback = 0) => {
  if (value === undefined || value === null || value === '') return fallback;
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : null;
};

const parsePositiveNumber = (value) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
};

app.use(express.json({ limit: '2mb' }));
app.use((req, res, next) => {
  const requestOrigin = req.headers.origin;
  const allowedOrigin = config.nodeEnv !== 'production'
    || !requestOrigin
    || config.allowedOrigins.length === 0
    || config.allowedOrigins.includes(requestOrigin);

  if (!allowedOrigin) {
    return res.status(403).json({ message: 'Origin not allowed.' });
  }

  if (requestOrigin) {
    res.header('Access-Control-Allow-Origin', requestOrigin);
  }
  res.header('Vary', 'Origin');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
  res.header('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,DELETE,OPTIONS');

  if (req.method === 'OPTIONS') {
    return res.sendStatus(204);
  }

  next();
});

app.use((req, res, next) => {
  dbStore.ready.then(() => next()).catch(next);
});

app.get('/api/health', (req, res) => {
  res.json({
    ok: true,
    message: 'Elvara API is running',
    timestamp: new Date().toISOString(),
    environment: config.nodeEnv,
  });
});

app.get('/api/products', asyncRoute(async (req, res) => {
  const db = await readDb();
  res.json(db.products);
}));

app.get('/api/products/:id', asyncRoute(async (req, res) => {
  const db = await readDb();
  const product = db.products.find((item) => item.id === req.params.id);

  if (!product) {
    return res.status(404).json({ message: 'Product not found' });
  }

  return res.json(product);
}));

app.post('/api/products', verifyToken, requireAdmin, asyncRoute(async (req, res) => {
  const db = await readDb();
  const payload = req.body || {};

  const price = parsePositiveNumber(payload.price);
  const stockQuantity = parseNonNegativeNumber(payload.stockQuantity, 0);
  const lowStockThreshold = parseNonNegativeNumber(payload.lowStockThreshold, 3);

  if (!payload.name || !payload.category || price === null) {
    return res.status(400).json({ message: 'Name, category, and a valid positive price are required.' });
  }
  if (stockQuantity === null || lowStockThreshold === null) {
    return res.status(400).json({ message: 'Stock quantity and low-stock threshold must be valid non-negative numbers.' });
  }

  const newProduct = {
    ...payload,
    id: payload.id || generateId('prod'),
    sizes: payload.sizes || ['One Size'],
    colors: payload.colors || ['Default'],
    price,
    stockQuantity,
    lowStockThreshold,
    isAvailable: stockQuantity > 0 && payload.isAvailable !== false,
    featured: Boolean(payload.featured),
    details: payload.details || [],
    sku: payload.sku || `ELV-${Date.now().toString().slice(-6)}`
  };

  db.products.unshift(newProduct);
  await writeDb(db);

  res.status(201).json(newProduct);
}));

app.put('/api/products/:id', verifyToken, requireAdmin, asyncRoute(async (req, res) => {
  const db = await readDb();
  const index = db.products.findIndex((item) => item.id === req.params.id);

  if (index === -1) {
    return res.status(404).json({ message: 'Product not found' });
  }

  const payload = req.body || {};
  const nextPrice = payload.price === undefined
    ? db.products[index].price
    : parsePositiveNumber(payload.price);
  const nextStock = payload.stockQuantity === undefined
    ? db.products[index].stockQuantity
    : parseNonNegativeNumber(payload.stockQuantity);
  const nextThreshold = payload.lowStockThreshold === undefined
    ? db.products[index].lowStockThreshold
    : parseNonNegativeNumber(payload.lowStockThreshold);

  if (nextPrice === null || nextStock === null || nextThreshold === null) {
    return res.status(400).json({ message: 'Price must be positive and stock fields must be valid non-negative numbers.' });
  }

  db.products[index] = {
    ...db.products[index],
    ...payload,
    id: req.params.id,
    price: nextPrice,
    stockQuantity: nextStock,
    lowStockThreshold: nextThreshold,
    isAvailable: nextStock > 0 && payload.isAvailable !== false,
  };

  await writeDb(db);
  res.json(db.products[index]);
}));

app.delete('/api/products/:id', verifyToken, requireAdmin, asyncRoute(async (req, res) => {
  const db = await readDb();
  const productIndex = db.products.findIndex((item) => item.id === req.params.id);

  if (productIndex === -1) {
    return res.status(404).json({ message: 'Product not found' });
  }

  const [deletedProduct] = db.products.splice(productIndex, 1);
  await writeDb(db);

  res.json({
    message: 'Product deleted successfully',
    deletedProduct
  });
}));

app.get('/api/users', verifyToken, requireAdmin, asyncRoute(async (req, res) => {
  const db = await readDb();
  res.json(db.users.map((user) => sanitizeUser(user)));
}));

app.post('/api/users/register', asyncRoute(async (req, res) => {
  const db = await readDb();
  const payload = req.body || {};

  const name = typeof payload.name === 'string' ? payload.name.trim() : '';
  const normalizedEmail = typeof payload.email === 'string' ? payload.email.trim().toLowerCase() : '';

  if (!name || !normalizedEmail) {
    return res.status(400).json({ message: 'Name and email are required.' });
  }

  const password = typeof payload.password === 'string' ? payload.password : '';
  if (password.length < 6) {
    return res.status(400).json({ message: 'Password must be at least 6 characters.' });
  }

  if (db.users.some((user) => String(user.email || '').trim().toLowerCase() === normalizedEmail)) {
    return res.status(409).json({ message: 'An account with this email already exists.' });
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const newUser = {
    id: payload.id || generateId('usr'),
    name,
    email: normalizedEmail,
    password: passwordHash,
    role: 'customer',
    phone: payload.phone || '',
    address: payload.address || '',
    city: payload.city || '',
    postalCode: payload.postalCode || '',
    createdAt: new Date().toISOString()
  };

  db.users.push(newUser);
  await writeDb(db);

  const token = createToken(newUser);
  res.status(201).json({
    user: sanitizeUser(newUser),
    token,
    message: 'User registered successfully.'
  });
}));

app.post('/api/users/login', asyncRoute(async (req, res) => {
  const db = await readDb();
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  const requestedRole = req.body?.requestedRole;

  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required.' });
  }

  if (requestedRole && !['customer', 'admin'].includes(requestedRole)) {
    return res.status(400).json({ message: 'Invalid login role.' });
  }

  const user = db.users.find(
    (entry) => String(entry.email || '').trim().toLowerCase() === email
  );

  if (!user) {
    return res.status(404).json({ message: 'No account found with this email.' });
  }

  let isValidPassword = false;
  if (typeof user.password === 'string') {
    if (user.password === password) {
      isValidPassword = true;
    } else if (user.password.startsWith('$2')) {
      try {
        isValidPassword = await bcrypt.compare(password, user.password);
      } catch {
        isValidPassword = false;
      }
    }
  }

  if (!isValidPassword) {
    return res.status(401).json({ message: 'Incorrect password.' });
  }

  if (requestedRole && user.role !== requestedRole) {
    const message = requestedRole === 'admin'
      ? 'This account does not have administrator access.'
      : 'Administrator accounts must use the Admin Portal.';
    return res.status(403).json({ message });
  }

  const token = createToken(user);
  res.json({
    user: sanitizeUser(user),
    token,
    message: 'Logged in successfully.'
  });
}));

app.get('/api/users/me', verifyToken, asyncRoute(async (req, res) => {
  const db = await readDb();
  const user = db.users.find((entry) => entry.id === req.user.id || entry.email === req.user.email);

  if (!user) {
    return res.status(404).json({ message: 'User not found.' });
  }

  return res.json({ user: sanitizeUser(user) });
}));

app.get('/api/orders', verifyToken, asyncRoute(async (req, res) => {
  const db = await readDb();

  if (req.user.role === 'admin') {
    return res.json(db.orders);
  }

  const ownOrders = db.orders.filter((order) => {
    return order.userId === req.user.id || order.customerEmail?.toLowerCase() === req.user.email?.toLowerCase();
  });

  return res.json(ownOrders);
}));

app.post('/api/orders', asyncRoute(async (req, res) => {
  const db = await readDb();
  const payload = req.body || {};

  if (!payload.userId || !Array.isArray(payload.items) || payload.items.length === 0 || !payload.deliveryDetails) {
    return res.status(400).json({ message: 'User, items, and delivery details are required.' });
  }

  const stockUpdates = new Map();
  for (const item of payload.items) {
    const quantity = Number(item.quantity || 0);
    if (!item.productId || !Number.isInteger(quantity) || quantity <= 0) {
      return res.status(400).json({ message: 'Every order item must have a valid product and quantity.' });
    }

    const product = db.products.find((entry) => entry.id === item.productId);
    if (!product) {
      return res.status(404).json({ message: `Product not found: ${item.productId}` });
    }

    const requested = (stockUpdates.get(item.productId) || 0) + quantity;
    if (requested > Number(product.stockQuantity || 0)) {
      return res.status(409).json({ message: `Insufficient stock for ${product.name}.` });
    }
    stockUpdates.set(item.productId, requested);
  }

  for (const [productId, quantity] of stockUpdates) {
    const product = db.products.find((entry) => entry.id === productId);
    const updatedStock = Math.max(0, Number(product.stockQuantity || 0) - quantity);
    product.stockQuantity = updatedStock;
    product.isAvailable = updatedStock > 0;
  }

  const orderNumber = `ELV-${String(Date.now()).slice(-5)}`;
  const createdAt = new Date().toISOString();
  const invoiceNumber = `INV-${orderNumber}`;
  const confirmation = {
    to: payload.customerEmail || payload.deliveryDetails.email || 'customer@example.com',
    from: 'concierge@elvaraboutique.com',
    sentAt: createdAt,
    subject: `Your Elvara Boutique invoice ${invoiceNumber}`,
    invoice: {
      attachmentName: `elvara_invoice_${orderNumber}.pdf`,
      invoiceNumber,
      total: Number(payload.total || 0),
      subtotal: Number(payload.subtotal || 0),
      shippingFee: Number(payload.shippingFee || 0),
      tax: Number(payload.tax || 0),
      itemCount: Array.isArray(payload.items) ? payload.items.reduce((sum, item) => sum + Number(item.quantity || 0), 0) : 0,
    },
  };

  const newOrder = {
    id: payload.id || generateId('ord'),
    orderNumber,
    userId: payload.userId,
    customerName: payload.customerName || payload.deliveryDetails.fullName || 'Guest Customer',
    customerEmail: payload.customerEmail || payload.deliveryDetails.email || 'guest@example.com',
    customerPhone: payload.customerPhone || payload.deliveryDetails.phone || '',
    deliveryDetails: payload.deliveryDetails,
    items: payload.items,
    subtotal: Number(payload.subtotal || 0),
    shippingFee: Number(payload.shippingFee || 0),
    tax: Number(payload.tax || 0),
    total: Number(payload.total || 0),
    paymentMethod: payload.paymentMethod || 'Cash on Delivery',
    paymentStatus: payload.paymentStatus || 'Pending',
    orderStatus: payload.orderStatus || 'Pending',
    createdAt,
    updatedAt: createdAt,
    timeline: [{
      status: payload.orderStatus || 'Pending',
      timestamp: new Date().toLocaleString(),
      note: 'Order created successfully.'
    }],
    confirmation,
  };

  db.orders.unshift(newOrder);
  await writeDb(db);

  try {
    const emailResult = await sendInvoiceEmail(newOrder);
    newOrder.confirmation = {
      ...newOrder.confirmation,
      emailDelivery: {
        status: emailResult.sent ? 'sent' : emailResult.simulated ? 'simulated' : 'failed',
        to: emailResult.to || newOrder.customerEmail,
        sentAt: emailResult.sent ? new Date().toISOString() : null,
        reason: emailResult.reason || null,
      },
    };
    db.orders[0] = newOrder;
    await writeDb(db);
  } catch (error) {
    newOrder.confirmation = {
      ...newOrder.confirmation,
      emailDelivery: {
        status: 'failed',
        to: newOrder.customerEmail,
        sentAt: null,
        reason: error instanceof Error ? error.message : 'Invoice email could not be sent.',
      },
    };
    db.orders[0] = newOrder;
    await writeDb(db);
  }

  res.status(201).json(newOrder);
}));

app.patch('/api/orders/:id/status', verifyToken, requireAdmin, asyncRoute(async (req, res) => {
  const db = await readDb();
  const orderIndex = db.orders.findIndex((item) => item.id === req.params.id);

  if (orderIndex === -1) {
    return res.status(404).json({ message: 'Order not found' });
  }

  const nextStatus = req.body?.status;
  if (!nextStatus || !ORDER_STATUSES.has(nextStatus)) {
    return res.status(400).json({ message: 'Invalid order status.' });
  }

  const currentOrder = db.orders[orderIndex];
  const note = req.body?.note || `Order marked as ${nextStatus}.`;

  currentOrder.orderStatus = nextStatus;
  currentOrder.updatedAt = new Date().toISOString();
  if (!Array.isArray(currentOrder.timeline)) {
    currentOrder.timeline = [];
  }
  currentOrder.timeline.push({
    status: nextStatus,
    timestamp: new Date().toLocaleString(),
    note
  });

  await writeDb(db);
  res.json(currentOrder);
}));

app.post('/api/payments/checkout', asyncRoute(async (req, res) => {
  const { amount, currency = 'USD', paymentMethod = 'Credit/Debit Card', customerEmail, orderNumber } = req.body || {};
  const parsedAmount = parsePositiveNumber(amount);

  if (parsedAmount === null) {
    return res.status(400).json({ message: 'A valid payment amount is required.' });
  }

  try {
    const result = await authorizePayment({
      amount: parsedAmount,
      currency,
      paymentMethod,
      customerEmail,
      orderNumber,
    });

    return res.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Payment authorization failed.';
    return res.status(502).json({ message });
  }
}));

app.get('/api/admin/payments', verifyToken, requireAdmin, asyncRoute(async (req, res) => {
  const db = await readDb();
  const adminUser = db.users.find((user) => user.role === 'admin');
  const payments = await dbStore.getPayments();

  return res.json({
    adminUser: adminUser ? sanitizeUser(adminUser) : null,
    walletBalance: adminUser?.walletBalance || 0,
    payments,
  });
}));

app.get('/api/dashboard', verifyToken, requireAdmin, asyncRoute(async (req, res) => {
  const db = await readDb();
  const totalRevenue = db.orders.reduce((sum, order) => sum + Number(order.total || 0), 0);
  const totalOrders = db.orders.length;
  const lowStockProducts = db.products.filter((product) => product.stockQuantity <= product.lowStockThreshold);

  res.json({
    totalRevenue,
    totalOrders,
    totalProducts: db.products.length,
    lowStockProducts: lowStockProducts.length,
    products: db.products
  });
}));

app.get('/api/orders/:id/invoice', verifyToken, asyncRoute(async (req, res) => {
  const db = await readDb();
  const order = db.orders.find((item) => item.id === req.params.id);

  if (!order) {
    return res.status(404).json({ message: 'Order not found.' });
  }

  const isOwner = order.userId === req.user.id || order.customerEmail?.toLowerCase() === req.user.email?.toLowerCase();
  if (req.user.role !== 'admin' && !isOwner) {
    return res.status(403).json({ message: 'You do not have access to this invoice.' });
  }

  try {
    const pdfBytes = await generateInvoicePdf(order);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="elvara_invoice_${order.orderNumber}.pdf"`);
    return res.send(Buffer.from(pdfBytes));
  } catch (error) {
    return res.status(500).json({ message: 'Unable to generate the invoice PDF.' });
  }
}));

if (config.nodeEnv === 'production' && !process.env.VERCEL) {
  const distDir = path.resolve(__dirname, '..', 'dist');

  if (fs.existsSync(distDir)) {
    app.use(express.static(distDir, {
      maxAge: '1d',
      index: false,
    }));

    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api')) {
        return next();
      }
      return res.sendFile(path.join(distDir, 'index.html'));
    });
  }
}

app.use((error, req, res, next) => {
  console.error('API request failed:', error);
  if (res.headersSent) {
    return next(error);
  }
  return res.status(500).json({ message: 'An unexpected server error occurred.' });
});

const startServer = async () => {
  await dbStore.ready;
  app.listen(config.port, () => {
    console.log(`Elvara API running on http://localhost:${config.port}`);
  });
};

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  startServer().catch((error) => {
    console.error('Unable to initialize the database:', error);
    process.exitCode = 1;
  });
}

export default app;
