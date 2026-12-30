import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { spawn } from 'node:child_process';

const baseUrl = 'http://localhost:4011/api';
let server;

const waitForServer = async () => {
  for (let attempt = 0; attempt < 100; attempt += 1) {
    try {
      const response = await fetch(`${baseUrl}/health`);
      if (response.ok) return;
    } catch {}
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  throw new Error('Test API server did not start.');
};

beforeAll(async () => {
  server = spawn(process.execPath, ['server/index.js'], {
    cwd: process.cwd(),
    env: { ...process.env, PORT: '4011', NODE_ENV: 'development' },
    stdio: 'ignore',
  });
  await waitForServer();
});

afterAll(() => {
  server?.kill();
});

async function login(email, password) {
  const response = await fetch(`${baseUrl}/users/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  expect(response.ok).toBe(true);
  return response.json();
}

describe('Elvara API security', () => {
  it('reports a healthy public status', async () => {
    const response = await fetch(`${baseUrl}/health`);
    expect(response.status).toBe(200);
    expect((await response.json()).ok).toBe(true);
  });

  it('rejects unauthenticated dashboard access', async () => {
    const response = await fetch(`${baseUrl}/dashboard`);
    expect(response.status).toBe(401);
  });

  it('rejects customer dashboard access', async () => {
    const session = await login('aria.m@example.com', 'customer123');
    const response = await fetch(`${baseUrl}/dashboard`, {
      headers: { Authorization: `Bearer ${session.token}` },
    });
    expect(response.status).toBe(403);
  });

  it('allows administrator dashboard access', async () => {
    const session = await login('admin@elvara.com', 'admin123');
    const response = await fetch(`${baseUrl}/dashboard`, {
      headers: { Authorization: `Bearer ${session.token}` },
    });
    expect(response.status).toBe(200);
  });

  it('downloads an invoice PDF for an authorized administrator', async () => {
    const session = await login('admin@elvara.com', 'admin123');
    const headers = { Authorization: `Bearer ${session.token}` };
    const ordersResponse = await fetch(`${baseUrl}/orders`, { headers });
    expect(ordersResponse.status).toBe(200);
    const orders = await ordersResponse.json();
    expect(orders.length).toBeGreaterThan(0);

    const invoiceResponse = await fetch(`${baseUrl}/orders/${orders[0].id}/invoice`, { headers });
    expect(invoiceResponse.status).toBe(200);
    expect(invoiceResponse.headers.get('content-type')).toContain('application/pdf');
    expect((await invoiceResponse.arrayBuffer()).byteLength).toBeGreaterThan(1000);
  });

  it('forces public registrations to the customer role', async () => {
    const email = `customer-${Date.now()}@example.com`;
    const response = await fetch(`${baseUrl}/users/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Security Test Customer',
        email,
        password: 'secure123',
        role: 'admin',
      }),
    });

    expect(response.status).toBe(201);
    const session = await response.json();
    expect(session.user.role).toBe('customer');
  });

  it('rejects weak passwords during registration', async () => {
    const response = await fetch(`${baseUrl}/users/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Weak Password Customer',
        email: `weak-${Date.now()}@example.com`,
        password: '123',
      }),
    });
    expect(response.status).toBe(400);
    expect((await response.json()).message).toContain('at least 6');
  });

  it('rejects login requests without credentials', async () => {
    const response = await fetch(`${baseUrl}/users/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: '', password: '' }),
    });
    expect(response.status).toBe(400);
  });

  it('rejects an order that exceeds available stock', async () => {
    const productResponse = await fetch(`${baseUrl}/products/prod-1`);
    expect(productResponse.status).toBe(200);
    const product = await productResponse.json();

    const response = await fetch(`${baseUrl}/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userId: 'usr-1',
        customerEmail: 'aria.m@example.com',
        deliveryDetails: {
          fullName: 'Aria Montgomery',
          email: 'aria.m@example.com',
          phone: '555-0100',
        },
        items: [{
          productId: product.id,
          name: product.name,
          price: product.price,
          quantity: product.stockQuantity + 1,
        }],
        subtotal: product.price * (product.stockQuantity + 1),
        total: product.price * (product.stockQuantity + 1),
      }),
    });

    expect(response.status).toBe(409);
  });

  it('rejects customer login from the admin portal', async () => {
    const response = await fetch(`${baseUrl}/users/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'aria.m@example.com',
        password: 'customer123',
        requestedRole: 'admin',
      }),
    });
    expect(response.status).toBe(403);
  });

  it('rejects administrator login from the customer portal', async () => {
    const response = await fetch(`${baseUrl}/users/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'admin@elvara.com',
        password: 'admin123',
        requestedRole: 'customer',
      }),
    });
    expect(response.status).toBe(403);
  });

  it('allows a registered customer to log in with the new password', async () => {
    const email = `login-${Date.now()}@example.com`;
    const registerResponse = await fetch(`${baseUrl}/users/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Login Test Customer', email, password: 'newpass123' }),
    });
    expect(registerResponse.status).toBe(201);

    const loginResponse = await fetch(`${baseUrl}/users/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password: 'newpass123', requestedRole: 'customer' }),
    });
    expect(loginResponse.status).toBe(200);
    expect((await loginResponse.json()).token).toBeTruthy();
  });
});
