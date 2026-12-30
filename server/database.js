import Database from 'better-sqlite3';
import { neon } from '@neondatabase/serverless';
import bcrypt from 'bcryptjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { config } from './config.js';
import { mockProducts, mockUsers, mockOrders } from './mockData.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dataDir = path.join(__dirname, '..', 'data');
const databaseUrl = config.databaseUrl;

const getSeededUsers = () => mockUsers.map((user) => {
  const useProductionAdmin = config.nodeEnv === 'production' && user.role === 'admin';
  return {
    ...user,
    email: useProductionAdmin ? config.adminEmail : user.email,
    password: bcrypt.hashSync(useProductionAdmin ? config.adminPassword : user.password, 10),
  };
});

const saveRows = (db, table, items) => {
  db.exec(`DELETE FROM ${table}`);
  const stmt = db.prepare(`INSERT INTO ${table} (id, data) VALUES (?, ?)`);
  for (const item of items) {
    stmt.run(item.id, JSON.stringify(item));
  }
};

const createSqliteStore = () => {
  fs.mkdirSync(dataDir, { recursive: true });
  const db = new Database(path.join(dataDir, 'elvara.sqlite'));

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

  const seededUsers = getSeededUsers();
  const insertSeed = (table, items) => {
    const stmt = db.prepare(`INSERT OR IGNORE INTO ${table} (id, data) VALUES (?, ?)`);
    for (const item of items) {
      stmt.run(item.id, JSON.stringify(item));
    }
  };
  insertSeed('products', mockProducts);
  insertSeed('users', seededUsers);
  insertSeed('orders', mockOrders);

  const getRows = (table) => db.prepare(`SELECT data FROM ${table} ORDER BY rowid DESC`)
    .all()
    .map((row) => JSON.parse(row.data));

  return {
    ready: Promise.resolve(),
    getProducts: () => getRows('products'),
    getUsers: () => getRows('users'),
    getOrders: () => getRows('orders'),
    getPayments: () => getRows('payments'),
    saveProducts: (items) => saveRows(db, 'products', items),
    saveUsers: (items) => saveRows(db, 'users', items),
    saveOrders: (items) => saveRows(db, 'orders', items),
    saveAll: ({ products, users, orders }) => {
      const save = db.transaction(() => {
        saveRows(db, 'products', products);
        saveRows(db, 'users', users);
        saveRows(db, 'orders', orders);
      });
      save();
    },
    savePayments: (items) => saveRows(db, 'payments', items),
    addPayment: (payment) => {
      const existing = db.prepare('SELECT 1 FROM payments WHERE id = ?').get(payment.id);
      if (!existing) {
        db.prepare('INSERT INTO payments (id, data) VALUES (?, ?)').run(payment.id, JSON.stringify(payment));
      }
      return payment;
    },
  };
};

const createNeonStore = () => {
  const sql = neon(databaseUrl);
  const tables = ['products', 'users', 'orders', 'payments'];
  const jsonRows = (items) => JSON.stringify(items.map((item) => ({ id: item.id, data: item })));

  const replaceRows = async (rowsByTable) => {
    const queries = [];
    for (const [table, items] of Object.entries(rowsByTable)) {
      queries.push(sql.query(`DELETE FROM ${table}`));
      if (items.length) {
        queries.push(sql.query(
          `INSERT INTO ${table} (id, data) SELECT id, data FROM jsonb_to_recordset($1::jsonb) AS records(id text, data jsonb)`,
          [jsonRows(items)],
        ));
      }
    }
    await sql.transaction(queries);
  };

  const insertSeedRows = async (table, items) => {
    await sql.query(
      `INSERT INTO ${table} (id, data) SELECT id, data FROM jsonb_to_recordset($1::jsonb) AS records(id text, data jsonb) ON CONFLICT (id) DO NOTHING`,
      [jsonRows(items)],
    );
  };

  const getRows = async (table) => {
    const rows = await sql.query(`SELECT data FROM ${table} ORDER BY sequence_id DESC`);
    return rows.map((row) => row.data);
  };

  const ready = (async () => {
    await Promise.all(tables.map((table) => sql.query(
      `CREATE TABLE IF NOT EXISTS ${table} (
        id TEXT PRIMARY KEY,
        data JSONB NOT NULL,
        sequence_id BIGSERIAL NOT NULL
      )`,
    )));

    const seededUsers = getSeededUsers();
    await Promise.all([
      insertSeedRows('products', mockProducts),
      insertSeedRows('users', seededUsers),
      insertSeedRows('orders', mockOrders),
    ]);
  })();

  return {
    ready,
    getProducts: () => getRows('products'),
    getUsers: () => getRows('users'),
    getOrders: () => getRows('orders'),
    getPayments: () => getRows('payments'),
    saveProducts: (items) => replaceRows({ products: items }),
    saveUsers: (items) => replaceRows({ users: items }),
    saveOrders: (items) => replaceRows({ orders: items }),
    saveAll: (data) => replaceRows({
      products: data.products,
      users: data.users,
      orders: data.orders,
    }),
    savePayments: (items) => replaceRows({ payments: items }),
    addPayment: async (payment) => {
      await sql.query(
        'INSERT INTO payments (id, data) VALUES ($1, $2::jsonb) ON CONFLICT (id) DO NOTHING',
        [payment.id, JSON.stringify(payment)],
      );
      return payment;
    },
  };
};

export const dbStore = databaseUrl ? createNeonStore() : createSqliteStore();
export default dbStore;
