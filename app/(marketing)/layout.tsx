import { Navbar } from '@/components/navbar'
import { createClient } from '@/lib/supabase/server'

export default async function MarketingLayout({ children }: { children: React.ReactNode }) {
  let user = null
  try {
    const supabase = await createClient()
    const { data: { user: authUser } } = await supabase.auth.getUser()
    if (authUser) {
      const { data } = await supabase.from('users').select('*').eq('id', authUser.id).single()
      user = data
    }
  } catch {
    // Supabase not configured yet — render page without auth
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar user={user} />
      <main className="flex-1">{children}</main>
      <footer className="border-t border-gray-200 bg-gray-50 py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <h3 className="font-bold text-[#1A3C6E] mb-3">Piano Academy</h3>
              <p className="text-sm text-gray-500">專業鋼琴線上學習平台，結合高品質影片課程與個人化教師反饋。</p>
            </div>
            <div>
              <h4 className="font-semibold text-gray-900 mb-3">課程</h4>
              <ul className="space-y-2 text-sm text-gray-500">
                <li><a href="/courses" className="hover:text-[#1A3C6E]">所有課程</a></li>
                <li><a href="/pricing" className="hover:text-[#1A3C6E]">訂閱方案</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-gray-900 mb-3">關於</h4>
              <ul className="space-y-2 text-sm text-gray-500">
                <li><a href="/about" className="hover:text-[#1A3C6E]">關於我們</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-gray-900 mb-3">聯絡</h4>
              <ul className="space-y-2 text-sm text-gray-500">
                <li>contact@pianoacademy.com</li>
              </ul>
            </div>
          </div>
          <div className="mt-8 border-t border-gray-200 pt-8 text-center text-sm text-gray-400">
            © 2026 Piano Academy. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  )
}
