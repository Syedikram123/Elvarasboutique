import Stripe from 'stripe';
import { config } from './config.js';
import { dbStore } from './database.js';

const buildMockAuthorization = ({ amount, currency, paymentMethod }) => {
  const paymentReference = `PAY-${Date.now()}-${Math.random().toString(16).slice(2, 6).toUpperCase()}`;

  return {
    ok: true,
    paymentReference,
    amount: Number(amount),
    currency,
    paymentMethod,
    status: 'authorized',
    message: 'Payment authorized successfully.',
  };
};

const sendInvoiceEmail = ({ customerEmail, orderNumber, total, paymentReference, paymentMethod }) => {
  const invoiceNumber = `INV-${orderNumber || paymentReference || 'AUTO'}`;

  return {
    ok: true,
    recipient: customerEmail || 'customer@example.com',
    subject: `Your Elvara invoice ${invoiceNumber}`,
    sentAt: new Date().toISOString(),
    invoiceNumber,
    paymentReference,
    paymentMethod,
    total,
    message: `Invoice email sent successfully to ${customerEmail || 'customer@example.com'}.`,
    provider: 'local-mail-simulated',
  };
};

export const creditAdminAccount = async ({ amount, paymentReference, paymentMethod, customerEmail, provider = 'mock' }) => {
  const users = await dbStore.getUsers();
  const adminUser = users.find((user) => user.role === 'admin');

  if (!adminUser) {
    return {
      credited: false,
      adminUserId: null,
      balance: 0,
      amount: Number(amount || 0),
      message: 'No admin account available to receive payment.',
    };
  }

  const currentBalance = Number(adminUser.walletBalance || 0);
  const updatedBalance = currentBalance + Number(amount || 0);
  const updatedUsers = users.map((user) => (
    user.id === adminUser.id
      ? { ...user, walletBalance: updatedBalance }
      : user
  ));

  await dbStore.saveUsers(updatedUsers);

  const paymentEntry = {
    id: paymentReference,
    amount: Number(amount || 0),
    currency: 'USD',
    paymentMethod,
    customerEmail: customerEmail || '',
    provider,
    receivedByAdminId: adminUser.id,
    receivedByAdminEmail: adminUser.email,
    receivedAt: new Date().toISOString(),
  };

  await dbStore.addPayment(paymentEntry);

  return {
    credited: true,
    adminUserId: adminUser.id,
    adminEmail: adminUser.email,
    balance: updatedBalance,
    amount: Number(amount || 0),
    message: 'Payment received by admin account successfully.',
  };
};

export const authorizePayment = async ({ amount, currency = 'USD', paymentMethod = 'Credit/Debit Card', customerEmail = '', orderNumber = '' }) => {
  if (config.paymentProvider === 'stripe' && config.stripeSecretKey) {
    try {
      const stripe = new Stripe(config.stripeSecretKey, {
        apiVersion: '2025-02-24.acacia',
      });

      const paymentIntent = await stripe.paymentIntents.create({
        amount: Math.round(Number(amount) * 100),
        currency: String(currency).toLowerCase(),
        automatic_payment_methods: { enabled: true },
        description: `Elvara purchase for ${customerEmail || 'customer'}`,
        metadata: {
          paymentMethod,
          customerEmail,
          app: 'elvara',
        },
      });

      const requiresCustomerAction = ['requires_payment_method', 'requires_action', 'requires_confirmation'].includes(paymentIntent.status);
      const result = {
        ok: true,
        paymentReference: paymentIntent.id,
        clientSecret: paymentIntent.client_secret,
        amount: Number(amount),
        currency,
        paymentMethod,
        status: requiresCustomerAction ? 'pending' : 'authorized',
        message: requiresCustomerAction
          ? 'Payment requires additional customer action.'
          : 'Payment authorized successfully via Stripe.',
        provider: 'stripe',
      };

      if (result.ok && result.status !== 'pending') {
        result.settlement = await creditAdminAccount({
          amount: result.amount,
          paymentReference: result.paymentReference,
          paymentMethod: result.paymentMethod,
          customerEmail,
          provider: result.provider,
        });
        result.invoiceEmail = sendInvoiceEmail({
          customerEmail,
          orderNumber,
          total: result.amount,
          paymentReference: result.paymentReference,
          paymentMethod: result.paymentMethod,
        });
      }

      return result;
    } catch (error) {
      console.error('Stripe payment authorization failed:', error.message);
      if (config.nodeEnv === 'production') {
        throw new Error('Payment provider is unavailable. Please try again later.');
      }

      const mockResult = buildMockAuthorization({ amount, currency, paymentMethod });
      mockResult.settlement = await creditAdminAccount({
        amount: mockResult.amount,
        paymentReference: mockResult.paymentReference,
        paymentMethod: mockResult.paymentMethod,
        customerEmail,
        provider: 'mock-fallback',
      });
      mockResult.invoiceEmail = sendInvoiceEmail({
        customerEmail,
        orderNumber,
        total: mockResult.amount,
        paymentReference: mockResult.paymentReference,
        paymentMethod: mockResult.paymentMethod,
      });
      return mockResult;
    }
  }

  const mockResult = buildMockAuthorization({ amount, currency, paymentMethod });
  mockResult.settlement = await creditAdminAccount({
    amount: mockResult.amount,
    paymentReference: mockResult.paymentReference,
    paymentMethod: mockResult.paymentMethod,
    customerEmail,
    provider: 'mock',
  });
  mockResult.invoiceEmail = sendInvoiceEmail({
    customerEmail,
    orderNumber,
    total: mockResult.amount,
    paymentReference: mockResult.paymentReference,
    paymentMethod: mockResult.paymentMethod,
  });

  return mockResult;
};
