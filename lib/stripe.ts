import Stripe from 'stripe'
import { PLANS } from './plans'

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2026-02-25.clover' as const,
})

export { PLANS }

export const STRIPE_PRICE_IDS = {
  explorer: {
    monthly: process.env.STRIPE_EXPLORER_MONTHLY_PRICE_ID!,
    yearly: process.env.STRIPE_EXPLORER_YEARLY_PRICE_ID!,
  },
  guided: {
    monthly: process.env.STRIPE_GUIDED_MONTHLY_PRICE_ID!,
    yearly: process.env.STRIPE_GUIDED_YEARLY_PRICE_ID!,
  },
  vip: {
    monthly: process.env.STRIPE_VIP_MONTHLY_PRICE_ID!,
    yearly: process.env.STRIPE_VIP_YEARLY_PRICE_ID!,
  },
}
