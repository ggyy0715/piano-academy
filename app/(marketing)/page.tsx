import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { CheckCircle, Play, Star, Music, Video, MessageSquare, Trophy, ArrowRight } from 'lucide-react'
import { PLANS } from '@/lib/plans'

export default function HomePage() {
  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#0A1835] via-[#1A3C6E] to-[#163266] py-24 md:py-32">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 left-10 h-64 w-64 rounded-full bg-white blur-3xl" />
          <div className="absolute bottom-10 right-10 h-96 w-96 rounded-full bg-blue-400 blur-3xl" />
        </div>
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
          <Badge className="mb-6 bg-white/20 text-white border-white/30 text-sm px-4 py-1">
            專業鋼琴 · 個人化教學 · 隨時隨地學習
          </Badge>
          <h1 className="text-4xl md:text-6xl font-bold text-white mb-6 leading-tight">
            讓每個人都能<br />
            <span className="text-[#C4A35A]">擁有專屬鋼琴老師</span>
          </h1>
          <p className="text-xl text-blue-100 mb-10 max-w-2xl mx-auto">
            結合高品質影片課程與老師的個人化反饋，不管你在哪裡，都能得到真正有效的鋼琴指導。
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/register">
              <Button size="lg" className="bg-white text-[#1A3C6E] hover:bg-gray-100 text-base px-8">
                免費開始學習 <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
            <Link href="/courses">
              <Button size="lg" variant="outline" className="border-white text-white hover:bg-white/10 text-base px-8">
                <Play className="mr-2 h-5 w-5" /> 瀏覽課程
              </Button>
            </Link>
          </div>
          <p className="mt-6 text-sm text-blue-200">首月免費 · 隨時取消 · 無任何隱藏費用</p>
        </div>
      </section>

      {/* Features */}
      <section className="py-24 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              不只是影片課程，而是真正的教學
            </h2>
            <p className="text-xl text-gray-500 max-w-2xl mx-auto">
              我們相信學習鋼琴需要個人化指導，而不只是觀看影片。
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                icon: Video,
                title: '結構化影片課程',
                desc: '從基礎到進階，5 個 Level 的系統性課程，搭配詳細講義和樂譜。',
                color: 'bg-blue-50 text-blue-600',
              },
              {
                icon: MessageSquare,
                title: '教師個人化反饋',
                desc: '上傳你的練習影片，老師在 48 小時內給予影片、語音或文字反饋。',
                color: 'bg-green-50 text-green-600',
              },
              {
                icon: Trophy,
                title: '遊戲化學習系統',
                desc: '完成課程、提交作業獲得徽章，保持學習動力。VIP 學員更可預約實體課。',
                color: 'bg-yellow-50 text-yellow-600',
              },
            ].map(({ icon: Icon, title, desc, color }) => (
              <Card key={title} className="border-0 shadow-lg hover:shadow-xl transition-shadow">
                <CardContent className="p-8">
                  <div className={`inline-flex h-14 w-14 items-center justify-center rounded-2xl ${color} mb-6`}>
                    <Icon className="h-7 w-7" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-3">{title}</h3>
                  <p className="text-gray-500 leading-relaxed">{desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-24 bg-gray-50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">如何運作？</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {[
              { step: '01', title: '選擇方案', desc: '根據學習目標選擇適合的訂閱方案' },
              { step: '02', title: '觀看課程', desc: '按自己的進度學習系統化的影片課程' },
              { step: '03', title: '提交作業', desc: '錄製並上傳你的練習影片' },
              { step: '04', title: '收到反饋', desc: '老師給予個人化指導，持續進步' },
            ].map(({ step, title, desc }) => (
              <div key={step} className="text-center">
                <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#1A3C6E] text-white font-bold text-lg">
                  {step}
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">{title}</h3>
                <p className="text-gray-500 text-sm">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing preview */}
      <section className="py-24 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">透明定價，沒有隱藏費用</h2>
            <p className="text-xl text-gray-500">從免費試用開始，隨時升級或降級</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {Object.entries(PLANS).map(([key, plan], i) => (
              <Card key={key} className={`relative ${i === 1 ? 'border-[#1A3C6E] shadow-xl scale-105' : 'border-gray-200'}`}>
                {i === 1 && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                    <Badge className="bg-[#1A3C6E] text-white px-4 py-1">最受歡迎</Badge>
                  </div>
                )}
                <CardContent className="p-8">
                  <h3 className="text-xl font-bold text-gray-900 mb-2">{plan.name}</h3>
                  <div className="mb-6">
                    <span className="text-4xl font-bold text-gray-900">${plan.monthlyPrice}</span>
                    <span className="text-gray-500">/月</span>
                  </div>
                  <ul className="space-y-3 mb-8">
                    {plan.features.map(f => (
                      <li key={f} className="flex items-start gap-2 text-sm">
                        <CheckCircle className="h-4 w-4 text-green-500 shrink-0 mt-0.5" />
                        <span className="text-gray-600">{f}</span>
                      </li>
                    ))}
                  </ul>
                  <Link href="/pricing">
                    <Button variant={i === 1 ? 'default' : 'outline'} className="w-full">
                      開始使用
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-24 bg-gray-50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">學員的真實評價</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                name: '小明',
                tier: 'Guided 方案',
                text: '老師的反饋非常詳細，讓我知道我哪裡做得好、哪裡需要改進。比去音樂教室便宜很多，效果卻更好！',
              },
              {
                name: 'Jessica',
                tier: 'VIP 方案',
                text: '我是完全零基礎開始學的，三個月後已經可以彈奏完整的曲子了。線上課程加上老師一對一的反饋，真的很有效。',
              },
              {
                name: '王大哥',
                tier: 'Explorer 方案',
                text: '課程內容很紮實，影片品質很高。我可以反覆觀看直到真正理解，這是傳統教室課無法做到的。',
              },
            ].map(({ name, tier, text }) => (
              <Card key={name} className="border-0 shadow-lg">
                <CardContent className="p-8">
                  <div className="flex mb-4">
                    {[1, 2, 3, 4, 5].map(s => (
                      <Star key={s} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                    ))}
                  </div>
                  <p className="text-gray-600 mb-6 leading-relaxed">"{text}"</p>
                  <div>
                    <p className="font-semibold text-gray-900">{name}</p>
                    <p className="text-sm text-gray-500">{tier}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 bg-[#1A3C6E]">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
            準備好開始你的鋼琴之旅了嗎？
          </h2>
          <p className="text-xl text-blue-200 mb-10">
            加入數百位正在進步的學員，今天就開始。
          </p>
          <Link href="/register">
            <Button size="lg" className="bg-white text-[#1A3C6E] hover:bg-gray-100 text-base px-10">
              立即免費開始 <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </Link>
        </div>
      </section>
    </div>
  )
}
