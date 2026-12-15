import dotenv from 'dotenv';

dotenv.config();

const DEFAULT_PORT = 4000;
const nodeEnv = process.env.NODE_ENV || 'development';
const jwtSecret = process.env.JWT_SECRET;

if (nodeEnv === 'production' && (!jwtSecret || jwtSecret === 'change-me-in-production')) {
  throw new Error('JWT_SECRET must be set to a secure value when NODE_ENV=production.');
}

export const config = {
  port: Number(process.env.PORT || DEFAULT_PORT),
  jwtSecret: jwtSecret || 'elvara-dev-secret-change-me',
  nodeEnv,
  apiBaseUrl: process.env.VITE_API_URL || 'http://localhost:4000/api',
  databaseMode: process.env.DATABASE_MODE || 'sqlite',
  allowedOrigins: (process.env.ALLOWED_ORIGINS || '').split(',').map((origin) => origin.trim()).filter(Boolean),
  paymentProvider: process.env.PAYMENT_PROVIDER || 'mock',
  stripeSecretKey: process.env.STRIPE_SECRET_KEY || '',
  smtpHost: process.env.SMTP_HOST || '',
  smtpPort: Number(process.env.SMTP_PORT || 587),
  smtpSecure: String(process.env.SMTP_SECURE || 'false').toLowerCase() === 'true',
  smtpUser: process.env.SMTP_USER || '',
  smtpPass: process.env.SMTP_PASS || '',
  smtpFrom: process.env.SMTP_FROM || 'Elvara Boutique <concierge@elvaraboutique.com>',
};

export const isProduction = config.nodeEnv === 'production';
