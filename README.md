<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://ai.google.dev/static/site-assets/images/share-ais-513315318.png" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/6fb5c96c-8303-454e-a2b3-cce0f9e19a34

# Elavara

A boutique commerce storefront and admin dashboard built with React, TypeScript, Vite, and a lightweight Express API.

## Local development

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Create a local environment file:
   `cp .env.example .env`
3. Start the backend API:
   `npm run server`
4. Start the frontend:
   `npm run dev`

The frontend runs on http://localhost:3000 and proxies API requests to http://localhost:4000.

## Production build

Run:

`npm run build`

The production bundle is generated in the dist folder.

## Deploying to Vercel

The repository includes a Vercel rewrite that sends `/api/*` requests to the Render API at `https://elvara-api.onrender.com`. The frontend can therefore use the same-origin `/api` URL without exposing API credentials in the browser.

1. Create a Neon Postgres project and copy its connection string.
2. Deploy the Render Blueprint from this repository. Set `DATABASE_URL` to the Neon connection string, then provide a production `ADMIN_EMAIL` and `ADMIN_PASSWORD` (at least 12 characters). Render generates `JWT_SECRET` from the Blueprint.
3. Import this repository into Vercel and deploy with the included `vercel.json`. Do not override `VITE_API_URL` in Vercel; the default `/api` path uses the rewrite.

The Render service must be deployed and its database configured before sign-in, registration, or other API features will work on the Vercel site. If the Render service URL changes, update the API rewrite in `vercel.json`.

## Environment variables

The app reads the following values from a .env file:

- PORT=4000
- JWT_SECRET=your-production-secret
- DATABASE_URL=your-Neon-Postgres-connection-string (required in production)
- ADMIN_EMAIL=your-production-admin-email (required in production)
- ADMIN_PASSWORD=your-unique-password-at-least-12-characters (required in production)
- VITE_API_URL=http://localhost:4000/api

Locally, the API defaults to SQLite and the frontend proxies `/api` to `http://localhost:4000`. Production uses Postgres via `DATABASE_URL`.

## API overview

- GET /api/health
- GET /api/products
- POST /api/users/login
- POST /api/users/register
- GET /api/orders
- POST /api/orders
- PATCH /api/orders/:id/status
- POST /api/payments/checkout

## Notes

- The backend seeds the demo products, users, and orders into an empty database. Demo customer sign-in: `aria.m@example.com` / `customer123`.
- Payment processing is currently mocked and should be replaced by a real provider such as Stripe or Razorpay.
