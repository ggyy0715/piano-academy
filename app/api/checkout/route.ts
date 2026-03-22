import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { stripe, STRIPE_PRICE_IDS } from '@/lib/stripe'
import { PLANS } from '@/lib/plans'

export async function POST(req: NextRequest) {
  const supabase = await createClient()
  const { data: { user: authUser } } = await supabase.auth.getUser()
  if (!authUser) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { tier, billing } = await req.json()

  const plan = PLANS[tier as keyof typeof PLANS]
  if (!plan) return NextResponse.json({ error: 'Invalid plan' }, { status: 400 })

  const priceIds = STRIPE_PRICE_IDS[tier as keyof typeof STRIPE_PRICE_IDS]
  if (!priceIds) return NextResponse.json({ error: 'Invalid plan' }, { status: 400 })

  const priceId = billing === 'yearly' ? priceIds.yearly : priceIds.monthly

  const { data: user } = await supabase.from('users').select('*').eq('id', authUser.id).single()

  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000'

  const session = await stripe.checkout.sessions.create({
    payment_method_types: ['card'],
    mode: 'subscription',
    customer_email: user?.stripe_customer_id ? undefined : authUser.email,
    customer: user?.stripe_customer_id || undefined,
    line_items: [{ price: priceId, quantity: 1 }],
    success_url: `${appUrl}/dashboard?success=1`,
    cancel_url: `${appUrl}/pricing`,
    metadata: { userId: authUser.id, tier, billing },
    subscription_data: {
      trial_period_days: 7,
      metadata: { userId: authUser.id, tier },
    },
  })

  return NextResponse.json({ url: session.url })
}
