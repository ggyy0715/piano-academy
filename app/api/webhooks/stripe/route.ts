import { NextRequest, NextResponse } from 'next/server'
import { stripe } from '@/lib/stripe'
import { createServiceClient } from '@/lib/supabase/server'
import type Stripe from 'stripe'

export async function POST(req: NextRequest) {
  const body = await req.text()
  const signature = req.headers.get('stripe-signature')!

  let event: Stripe.Event
  try {
    event = stripe.webhooks.constructEvent(body, signature, process.env.STRIPE_WEBHOOK_SECRET!)
  } catch (err) {
    console.error('Webhook signature verification failed:', err)
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 })
  }

  const supabase = await createServiceClient()

  switch (event.type) {
    case 'checkout.session.completed': {
      const session = event.data.object as Stripe.Checkout.Session
      const customerId = session.customer as string
      const subscriptionId = session.subscription as string

      if (subscriptionId) {
        const subscription = await stripe.subscriptions.retrieve(subscriptionId)
        const priceId = subscription.items.data[0]?.price.id
        const tier = getPlanTierFromPriceId(priceId)

        await supabase.from('users').update({
          stripe_customer_id: customerId,
          subscription_tier: tier,
          subscription_status: 'active',
        }).eq('email', session.customer_email!)
      }
      break
    }

    case 'customer.subscription.updated': {
      const subscription = event.data.object as Stripe.Subscription
      const priceId = subscription.items.data[0]?.price.id
      const tier = getPlanTierFromPriceId(priceId)

      await supabase.from('users').update({
        subscription_tier: tier,
        subscription_status: subscription.status as string,
      }).eq('stripe_customer_id', subscription.customer as string)
      break
    }

    case 'customer.subscription.deleted': {
      const subscription = event.data.object as Stripe.Subscription
      await supabase.from('users').update({
        subscription_tier: null,
        subscription_status: 'canceled',
      }).eq('stripe_customer_id', subscription.customer as string)
      break
    }

    case 'invoice.payment_failed': {
      const invoice = event.data.object as Stripe.Invoice
      await supabase.from('users').update({
        subscription_status: 'past_due',
      }).eq('stripe_customer_id', invoice.customer as string)
      break
    }
  }

  return NextResponse.json({ received: true })
}

function getPlanTierFromPriceId(priceId: string): string | null {
  const map: Record<string, string> = {
    [process.env.STRIPE_EXPLORER_MONTHLY_PRICE_ID!]: 'explorer',
    [process.env.STRIPE_EXPLORER_YEARLY_PRICE_ID!]: 'explorer',
    [process.env.STRIPE_GUIDED_MONTHLY_PRICE_ID!]: 'guided',
    [process.env.STRIPE_GUIDED_YEARLY_PRICE_ID!]: 'guided',
    [process.env.STRIPE_VIP_MONTHLY_PRICE_ID!]: 'vip',
    [process.env.STRIPE_VIP_YEARLY_PRICE_ID!]: 'vip',
  }
  return map[priceId] ?? null
}
