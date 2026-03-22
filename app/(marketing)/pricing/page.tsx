'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { CheckCircle, X } from 'lucide-react'
import { PLANS } from '@/lib/plans'
import Link from 'next/link'

export default function PricingPage() {
  const [billing, setBilling] = useState<'monthly' | 'yearly'>('monthly')

  const handleSubscribe = async (tier: string) => {
    const res = await fetch('/api/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tier, billing }),
    })
    const { url } = await res.json()
    if (url) window.location.href = url
  }

  return (
    <div className="py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">選擇適合你的方案</h1>
          <p className="text-xl text-gray-500 mb-8">所有方案均包含 7 天免費試用，隨時取消。</p>

          {/* Billing toggle */}
          <div className="inline-flex items-center gap-4 rounded-xl bg-gray-100 p-1.5">
            <button
              onClick={() => setBilling('monthly')}
              className={`rounded-lg px-6 py-2 text-sm font-medium transition-all ${
                billing === 'monthly' ? 'bg-white shadow text-gray-900' : 'text-gray-500'
              }`}
            >
              按月計費
            </button>
            <button
              onClick={() => setBilling('yearly')}
              className={`flex items-center gap-2 rounded-lg px-6 py-2 text-sm font-medium transition-all ${
                billing === 'yearly' ? 'bg-white shadow text-gray-900' : 'text-gray-500'
              }`}
            >
              按年計費
              <Badge className="bg-green-100 text-green-700 text-xs">省 15%</Badge>
            </button>
          </div>
        </div>

        {/* Plans */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          {Object.entries(PLANS).map(([key, plan], i) => {
            const price = billing === 'yearly' ? plan.yearlyPrice : plan.monthlyPrice
            const perMonth = billing === 'yearly' ? (plan.yearlyPrice / 12).toFixed(0) : plan.monthlyPrice

            return (
              <Card key={key} className={`relative flex flex-col ${i === 1 ? 'border-[#1A3C6E] border-2 shadow-xl' : ''}`}>
                {i === 1 && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                    <Badge className="bg-[#1A3C6E] text-white px-4 py-1 text-sm">最受歡迎</Badge>
                  </div>
                )}
                <CardContent className="flex flex-col flex-1 p-8">
                  <div className="mb-6">
                    <h2 className="text-2xl font-bold text-gray-900">{plan.name}</h2>
                    <div className="mt-4">
                      {billing === 'yearly' && (
                        <div className="text-sm text-gray-400 line-through">${plan.monthlyPrice}/月</div>
                      )}
                      <div className="flex items-baseline gap-1">
                        <span className="text-4xl font-bold text-gray-900">${perMonth}</span>
                        <span className="text-gray-500">/月</span>
                      </div>
                      {billing === 'yearly' && (
                        <p className="text-sm text-gray-500 mt-1">每年 ${price} 一次付清</p>
                      )}
                    </div>
                  </div>

                  <ul className="space-y-3 flex-1 mb-8">
                    {plan.features.map(f => (
                      <li key={f} className="flex items-start gap-2">
                        <CheckCircle className="h-5 w-5 text-green-500 shrink-0 mt-0.5" />
                        <span className="text-sm text-gray-600">{f}</span>
                      </li>
                    ))}
                  </ul>

                  <Button
                    onClick={() => handleSubscribe(key)}
                    variant={i === 1 ? 'default' : 'outline'}
                    size="lg"
                    className="w-full"
                  >
                    開始 {plan.name} 方案
                  </Button>
                </CardContent>
              </Card>
            )
          })}
        </div>

        {/* FAQ */}
        <div className="mt-24 max-w-3xl mx-auto">
          <h2 className="text-2xl font-bold text-gray-900 text-center mb-8">常見問題</h2>
          <div className="space-y-6">
            {[
              {
                q: '可以隨時取消嗎？',
                a: '是的，你可以隨時在帳戶設定中取消訂閱。取消後，你的訂閱將在當前計費週期結束後停止，期間仍可正常使用所有功能。',
              },
              {
                q: '方案之間可以升降級嗎？',
                a: '可以！你可以隨時升級或降級方案，費用將按比例計算。升級後立即生效，降級則在下一個計費週期生效。',
              },
              {
                q: '教師反饋需要多久時間？',
                a: 'Explorer 方案 72 小時內，Guided 方案 48 小時內，VIP 方案 24 小時內。我們保證在這個時間內回覆每一份作業。',
              },
              {
                q: '支援哪些付款方式？',
                a: '我們使用 Stripe 處理付款，支援所有主要信用卡、金融卡，以及部分地區的本地付款方式。',
              },
            ].map(({ q, a }) => (
              <div key={q} className="border-b border-gray-200 pb-6">
                <h3 className="font-semibold text-gray-900 mb-2">{q}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{a}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
