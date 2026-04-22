import Stripe from 'stripe';
import env from './env.js';

let client = null;

export function getStripe() {
  if (client) return client;
  if (!env.stripe.secretKey || env.stripe.secretKey.startsWith('sk_test_xxx')) {
    // Dev stub so the app runs without a real Stripe key.
    client = {
      paymentIntents: {
        create: async (params) => ({
          id: `pi_stub_${Date.now()}`,
          client_secret: `pi_stub_secret_${Date.now()}`,
          amount: params.amount,
          currency: params.currency,
          status: 'requires_confirmation',
        }),
        retrieve: async (id) => ({ id, status: 'succeeded' }),
        confirm: async (id) => ({ id, status: 'succeeded' }),
      },
      refunds: {
        create: async (params) => ({ id: `re_stub_${Date.now()}`, ...params, status: 'succeeded' }),
      },
    };
    return client;
  }
  client = new Stripe(env.stripe.secretKey, { apiVersion: '2024-06-20' });
  return client;
}
