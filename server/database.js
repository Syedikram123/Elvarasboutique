import Database from 'better-sqlite3';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import bcrypt from 'bcryptjs';
import { mockProducts, mockUsers, mockOrders } from './mockData.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dataDir = path.join(__dirname, '..', 'data');
const dbPath = path.join(dataDir, 'elvara.sqlite');

fs.mkdirSync(dataDir, { recursive: true });

const db = new Database(dbPath);

db.pragma('journal_mode = WAL');

db.exec(`
  CREATE TABLE IF NOT EXISTS products (
    id TEXT PRIMARY KEY,
    data TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    data TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS orders (
    id TEXT PRIMARY KEY,
    data TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS payments (
    id TEXT PRIMARY KEY,
    data TEXT NOT NULL
  );
`);

const seedData = () => {
  const seededUsers = mockUsers.map((user) => ({
    ...user,
    password: user.password ? bcrypt.hashSync(user.password, 10) : '',
  }));

  const insertProduct = db.prepare('INSERT OR IGNORE INTO products (id, data) VALUES (?, ?)');
  const insertUser = db.prepare('INSERT OR IGNORE INTO users (id, data) VALUES (?, ?)');
  const insertOrder = db.prepare('INSERT OR IGNORE INTO orders (id, data) VALUES (?, ?)');
  const insertPayment = db.prepare('INSERT OR IGNORE INTO payments (id, data) VALUES (?, ?)');

  const seed = db.transaction(() => {
    for (const product of mockProducts) {
      insertProduct.run(product.id, JSON.stringify(product));
    }

    for (const user of seededUsers) {
      insertUser.run(user.id, JSON.stringify(user));
    }

    for (const order of mockOrders) {
      insertOrder.run(order.id, JSON.stringify(order));
    }
  });

  seed();
};

seedData();

export const dbStore = {
  getProducts: () => db.prepare('SELECT data FROM products ORDER BY rowid DESC').all().map((row) => JSON.parse(row.data)),
  getUsers: () => db.prepare('SELECT data FROM users ORDER BY rowid DESC').all().map((row) => JSON.parse(row.data)),
  getOrders: () => db.prepare('SELECT data FROM orders ORDER BY rowid DESC').all().map((row) => JSON.parse(row.data)),
  getPayments: () => db.prepare('SELECT data FROM payments ORDER BY rowid DESC').all().map((row) => JSON.parse(row.data)),

  saveProducts: (products) => {
    db.exec('DELETE FROM products');
    const stmt = db.prepare('INSERT INTO products (id, data) VALUES (?, ?)');
    for (const product of products) {
      stmt.run(product.id, JSON.stringify(product));
    }
  },

  saveUsers: (users) => {
    db.exec('DELETE FROM users');
    const stmt = db.prepare('INSERT INTO users (id, data) VALUES (?, ?)');
    for (const user of users) {
      stmt.run(user.id, JSON.stringify(user));
    }
  },

  saveOrders: (orders) => {
    db.exec('DELETE FROM orders');
    const stmt = db.prepare('INSERT INTO orders (id, data) VALUES (?, ?)');
    for (const order of orders) {
      stmt.run(order.id, JSON.stringify(order));
    }
  },

  savePayments: (payments) => {
    db.exec('DELETE FROM payments');
    const stmt = db.prepare('INSERT INTO payments (id, data) VALUES (?, ?)');
    for (const payment of payments) {
      stmt.run(payment.id, JSON.stringify(payment));
    }
  },

  addPayment: (payment) => {
    const existing = db.prepare('SELECT 1 FROM payments WHERE id = ?').get(payment.id);
    if (existing) {
      return payment;
    }

    db.prepare('INSERT INTO payments (id, data) VALUES (?, ?)').run(payment.id, JSON.stringify(payment));
    return payment;
  },
};

export default db;
