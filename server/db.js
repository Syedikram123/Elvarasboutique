import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import bcrypt from 'bcryptjs';
import { mockProducts, mockUsers, mockOrders } from './mockData.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dataDir = path.join(__dirname, '..', 'data');
const dbPath = path.join(dataDir, 'elvara-db.json');

const defaultDb = {
  products: mockProducts,
  users: mockUsers.map((user) => ({
    ...user,
    password: user.password ? bcrypt.hashSync(user.password, 10) : '',
  })),
  orders: mockOrders,
};

export const ensureDb = () => {
  fs.mkdirSync(dataDir, { recursive: true });

  if (!fs.existsSync(dbPath)) {
    fs.writeFileSync(dbPath, JSON.stringify(defaultDb, null, 2));
    return;
  }

  try {
    const raw = fs.readFileSync(dbPath, 'utf8');
    const parsed = raw ? JSON.parse(raw) : null;

    const hasValidCollections =
      parsed &&
      Array.isArray(parsed.products) &&
      Array.isArray(parsed.users) &&
      Array.isArray(parsed.orders);

    const hasSeedData =
      hasValidCollections &&
      parsed.products.length > 0 &&
      parsed.users.length > 0 &&
      parsed.orders.length > 0;

    if (!hasValidCollections || !hasSeedData) {
      fs.writeFileSync(dbPath, JSON.stringify(defaultDb, null, 2));
    }
  } catch {
    fs.writeFileSync(dbPath, JSON.stringify(defaultDb, null, 2));
  }
};

export const readDb = () => {
  ensureDb();
  const raw = fs.readFileSync(dbPath, 'utf8');
  return JSON.parse(raw);
};

export const writeDb = (db) => {
  fs.writeFileSync(dbPath, JSON.stringify(db, null, 2));
};
