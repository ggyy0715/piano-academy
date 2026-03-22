import { createClient } from '@/lib/supabase/server'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Users, TrendingUp, DollarSign, BookOpen } from 'lucide-react'
import { getSubscriptionLabel } from '@/lib/utils'

export default async function AnalyticsPage() {
  const supabase = await createClient()

  const [
    { data: users },
    { data: submissions },
    { data: courseProgress },
  ] = await Promise.all([
    supabase.from('users').select('subscription_tier, subscription_status, created_at').eq('role', 'student'),
    supabase.from('submissions').select('status, submitted_at').order('submitted_at'),
    supabase.from('lesson_progress').select('status, lesson:lessons(course:courses(title, level))'),
  ])

  // Subscription breakdown
  const tierBreakdown = {
    explorer: users?.filter(u => u.subscription_tier === 'explorer' && u.subscription_status === 'active').length ?? 0,
    guided: users?.filter(u => u.subscription_tier === 'guided' && u.subscription_status === 'active').length ?? 0,
    vip: users?.filter(u => u.subscription_tier === 'vip' && u.subscription_status === 'active').length ?? 0,
    free: users?.filter(u => !u.subscription_tier).length ?? 0,
  }

  const totalActive = tierBreakdown.explorer + tierBreakdown.guided + tierBreakdown.vip
  const estimatedMRR = tierBreakdown.explorer * 29 + tierBreakdown.guided * 69 + tierBreakdown.vip * 149

  // Submission stats
  const totalSubmissions = submissions?.length ?? 0
  const pendingCount = submissions?.filter(s => s.status === 'pending').length ?? 0
  const reviewedCount = submissions?.filter(s => s.status === 'reviewed').length ?? 0

  // Level completion
  const levelCompletion = [1, 2, 3, 4, 5].map(level => {
    const levelProgress = courseProgress?.filter((p: any) => p.lesson?.course?.level === level) ?? []
    const completed = levelProgress.filter((p: any) => p.status === 'completed').length
    const total = levelProgress.length
    return { level, completed, total, pct: total > 0 ? Math.round((completed / total) * 100) : 0 }
  })

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">數據分析</h1>
        <p className="text-gray-500 mt-1">平台關鍵指標總覽</p>
      </div>

      {/* Key metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { icon: Users, label: '學員總數', value: users?.length ?? 0, sub: `${totalActive} 付費中` },
          { icon: DollarSign, label: '預估 MRR', value: `$${estimatedMRR}`, sub: '每月經常性收入' },
          { icon: BookOpen, label: '總作業數', value: totalSubmissions, sub: `${pendingCount} 待批改` },
          { icon: TrendingUp, label: '批改完成率', value: totalSubmissions > 0 ? `${Math.round((reviewedCount / totalSubmissions) * 100)}%` : '—', sub: `${reviewedCount} 已批改` },
        ].map(({ icon: Icon, label, value, sub }) => (
          <Card key={label}>
            <CardContent className="p-5">
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#EEF2FF] mb-3">
                <Icon className="h-5 w-5 text-[#1A3C6E]" />
              </div>
              <div className="text-2xl font-bold text-gray-900">{value}</div>
              <div className="text-sm text-gray-700 font-medium">{label}</div>
              <div className="text-xs text-gray-400 mt-0.5">{sub}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Subscription breakdown */}
        <Card>
          <CardHeader><CardTitle>訂閱方案分佈</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            {[
              { key: 'free', label: '免費用戶', count: tierBreakdown.free, color: 'bg-gray-200' },
              { key: 'explorer', label: 'Explorer ($29)', count: tierBreakdown.explorer, color: 'bg-blue-400' },
              { key: 'guided', label: 'Guided ($69)', count: tierBreakdown.guided, color: 'bg-purple-400' },
              { key: 'vip', label: 'VIP ($149)', count: tierBreakdown.vip, color: 'bg-yellow-400' },
            ].map(({ key, label, count, color }) => {
              const total = (users?.length ?? 1)
              const pct = Math.round((count / total) * 100)
              return (
                <div key={key}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-700">{label}</span>
                    <span className="font-medium">{count} 人 ({pct}%)</span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-gray-100">
                    <div className={`h-full rounded-full ${color} transition-all`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              )
            })}
          </CardContent>
        </Card>

        {/* Level completion */}
        <Card>
          <CardHeader><CardTitle>各 Level 完成率</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            {levelCompletion.map(({ level, completed, total, pct }) => (
              <div key={level}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-700">Level {level}</span>
                  <span className="font-medium">{completed}/{total} ({pct}%)</span>
                </div>
                <div className="h-2 w-full rounded-full bg-gray-100">
                  <div className="h-full rounded-full bg-[#1A3C6E] transition-all" style={{ width: `${pct}%` }} />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Recent users table */}
      <Card>
        <CardHeader><CardTitle>最新學員</CardTitle></CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="pb-3 text-left text-gray-500 font-medium">方案</th>
                  <th className="pb-3 text-left text-gray-500 font-medium">狀態</th>
                  <th className="pb-3 text-left text-gray-500 font-medium">加入時間</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {users?.slice(0, 10).map((u, i) => (
                  <tr key={i}>
                    <td className="py-3">
                      <Badge variant={u.subscription_tier ? 'default' : 'secondary'}>
                        {getSubscriptionLabel(u.subscription_tier)}
                      </Badge>
                    </td>
                    <td className="py-3">
                      <Badge variant={u.subscription_status === 'active' ? 'success' : u.subscription_status ? 'destructive' : 'outline'}>
                        {u.subscription_status ?? '免費'}
                      </Badge>
                    </td>
                    <td className="py-3 text-gray-500">
                      {new Date(u.created_at).toLocaleDateString('zh-TW')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
