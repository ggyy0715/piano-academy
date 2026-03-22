import Link from 'next/link'
import { Music } from 'lucide-react'

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex">
      {/* Left panel */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-[#0A1835] via-[#1A3C6E] to-[#163266] flex-col justify-between p-12">
        <Link href="/" className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/20">
            <Music className="h-5 w-5 text-white" />
          </div>
          <span className="text-xl font-bold text-white">Piano Academy</span>
        </Link>
        <div>
          <blockquote className="text-2xl font-medium text-white leading-relaxed mb-6">
            "音樂是靈魂的語言，鋼琴是最美麗的表達方式。"
          </blockquote>
          <p className="text-blue-200">— 加入數百位正在進步的學員</p>
        </div>
        <div className="grid grid-cols-3 gap-4">
          {['500+ 學員', '5000+ 作業批改', '98% 滿意度'].map(s => (
            <div key={s} className="rounded-xl bg-white/10 px-4 py-3 text-center">
              <p className="text-white text-sm font-medium">{s}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Right panel */}
      <div className="flex flex-1 flex-col justify-center px-6 py-12 lg:px-12">
        <div className="mx-auto w-full max-w-md">
          <div className="lg:hidden mb-8">
            <Link href="/" className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#1A3C6E]">
                <Music className="h-4 w-4 text-white" />
              </div>
              <span className="text-lg font-bold text-[#1A3C6E]">Piano Academy</span>
            </Link>
          </div>
          {children}
        </div>
      </div>
    </div>
  )
}
