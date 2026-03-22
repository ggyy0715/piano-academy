import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Music, Heart, Target, Award } from 'lucide-react'
import Link from 'next/link'

export default function AboutPage() {
  return (
    <div className="py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Hero */}
        <div className="text-center mb-20">
          <div className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-[#1A3C6E] mb-6">
            <Music className="h-8 w-8 text-white" />
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-6">
            我們相信每個人都有音樂的天賦
          </h1>
          <p className="text-xl text-gray-500 max-w-3xl mx-auto leading-relaxed">
            Piano Academy 成立的初衷，是讓優質的鋼琴教育不再受地域和時間限制。
            我們結合科技與音樂教育，讓每位學員都能獲得真正個人化的學習體驗。
          </p>
        </div>

        {/* Values */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-20">
          {[
            {
              icon: Heart,
              title: '熱忱教學',
              desc: '我們的老師不只是技術上的專家，更是真正熱愛音樂、熱愛教學的人。每一份反饋都是用心寫成的。',
            },
            {
              icon: Target,
              title: '個人化學習',
              desc: '我們拒絕千篇一律的教學方式。每位學員的基礎、目標和學習速度都不同，我們的反饋也因人而異。',
            },
            {
              icon: Award,
              title: '紮實基礎',
              desc: '我們的課程由淺入深，確保每位學員在進入下一個階段前，都有紮實的基礎。',
            },
          ].map(({ icon: Icon, title, desc }) => (
            <Card key={title} className="border-0 shadow-lg">
              <CardContent className="p-8 text-center">
                <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EEF2FF] mb-6">
                  <Icon className="h-7 w-7 text-[#1A3C6E]" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-3">{title}</h3>
                <p className="text-gray-500 leading-relaxed">{desc}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Teacher */}
        <div className="rounded-2xl bg-gradient-to-br from-[#1A3C6E] to-[#163266] p-12 text-center mb-20">
          <div className="mx-auto h-24 w-24 rounded-full bg-white/20 mb-6 flex items-center justify-center">
            <Music className="h-12 w-12 text-white" />
          </div>
          <h2 className="text-2xl font-bold text-white mb-4">關於老師</h2>
          <p className="text-blue-100 max-w-2xl mx-auto leading-relaxed">
            擁有超過 15 年的鋼琴演奏與教學經驗，曾在國內外音樂學院學習，
            並在多個國際比賽中獲獎。相信每位學生都有無限潛力，
            致力於用最適合每個人的方式傳授音樂的美。
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-20">
          {[
            { num: '500+', label: '學員' },
            { num: '5000+', label: '已批改作業' },
            { num: '15年', label: '教學經驗' },
            { num: '98%', label: '學員滿意度' },
          ].map(({ num, label }) => (
            <div key={label} className="text-center">
              <div className="text-4xl font-bold text-[#1A3C6E] mb-2">{num}</div>
              <div className="text-gray-500">{label}</div>
            </div>
          ))}
        </div>

        {/* CTA */}
        <div className="text-center">
          <h2 className="text-3xl font-bold text-gray-900 mb-6">準備好開始了嗎？</h2>
          <Link href="/register">
            <Button size="lg" className="px-10">立即免費開始</Button>
          </Link>
        </div>
      </div>
    </div>
  )
}
