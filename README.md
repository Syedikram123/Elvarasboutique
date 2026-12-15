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

## Environment variables

The app reads the following values from a .env file:

- PORT=4000
- JWT_SECRET=your-production-secret
- VITE_API_URL=http://localhost:4000/api

For deployment, set VITE_API_URL to your deployed API origin, or keep it as /api when frontend and backend are served together under the same origin.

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

- The backend currently uses a JSON file for persistence (data/elvara-db.json) for local/demo readiness.
- For production, replace this with a real database such as PostgreSQL or MongoDB.
- Payment processing is currently mocked and should be replaced by a real provider such as Stripe or Razorpay.
