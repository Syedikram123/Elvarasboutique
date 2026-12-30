import { describe, expect, it } from 'vitest';
import request from 'supertest';
import vercelApi from '../api/[...path].js';

describe('Vercel API function', () => {
  it('serves the health route through the function entry point', async () => {
    const response = await request(vercelApi).get('/api/health');

    expect(response.status).toBe(200);
    expect(response.body.ok).toBe(true);
  });

  it('routes customer sign-in when the function receives a path without the /api prefix', async () => {
    const response = await request(vercelApi)
      .post('/users/login')
      .send({
        email: 'aria.m@example.com',
        password: 'customer123',
        requestedRole: 'customer',
      });

    expect(response.status).toBe(200);
    expect(response.body.user.email).toBe('aria.m@example.com');
    expect(response.body.token).toBeTruthy();
  });
});
