import { createClient } from '@/lib/supabase/server'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Users, BookOpen, Upload, MessageSquare, TrendingUp } from 'lucide-react'

export default async function AdminDashboardPage() {
  const supabase = await createClient()

  const [
    { count: totalUsers },
    { count: totalCourses },
    { count: pendingSubmissions },
    { count: totalFeedback },
    { data: recentSubmissions },
  ] = await Promise.all([
    supabase.from('users').select('*', { count: 'exact', head: true }).eq('role', 'student'),
    supabase.from('courses').select('*', { count: 'exact', head: true }).eq('is_published', true),
    supabase.from('submissions').select('*', { count: 'exact', head: true }).eq('status', 'pending'),
    supabase.from('feedback').select('*', { count: 'exact', head: true }),
    supabase.from('submissions')
      .select('*, user:users(full_name), assignment:assignments(title, course:courses(title))')
      .eq('status', 'pending')
      .order('submitted_at', { ascending: false })
      .limit(5),
  ])

  const stats = [
    { icon: Users, label: '學員總數', value: totalUsers ?? 0, color: 'text-blue-600 bg-blue-50' },
    { icon: BookOpen, label: '已發布課程', value: totalCourses ?? 0, color: 'text-green-600 bg-green-50' },
    { icon: Upload, label: '待批改作業', value: pendingSubmissions ?? 0, color: 'text-orange-600 bg-orange-50', alert: (pendingSubmissions ?? 0) > 0 },
    { icon: MessageSquare, label: '累計反饋數', value: totalFeedback ?? 0, color: 'text-purple-600 bg-purple-50' },
  ]

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">教師後台</h1>
        <p className="text-gray-500 mt-1">平台概況總覽</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map(({ icon: Icon, label, value, color, alert }) => (
          <Card key={label} className={alert ? 'border-orange-200 bg-orange-50' : ''}>
            <CardContent className="p-5">
              <div className={`inline-flex h-10 w-10 items-center justify-center rounded-xl ${color} mb-3`}>
                <Icon className="h-5 w-5" />
              </div>
              <div className="text-2xl font-bold text-gray-900">{value}</div>
              <div className="text-sm text-gray-500">{label}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Pending submissions */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>最新待批改作業</CardTitle>
          <a href="/admin/submissions" className="text-sm text-[#1A3C6E] hover:underline">查看全部</a>
        </CardHeader>
        <CardContent>
          {recentSubmissions && recentSubmissions.length > 0 ? (
            <div className="space-y-3">
              {recentSubmissions.map((sub: any) => (
                <div key={sub.id} className="flex items-center justify-between rounded-lg border border-gray-100 p-4 hover:bg-gray-50">
                  <div>
                    <p className="font-medium text-gray-900">{sub.user?.full_name}</p>
                    <p className="text-sm text-gray-500">
                      [{sub.assignment?.course?.title}] {sub.assignment?.title}
                    </p>
                  </div>
                  <a href={`/admin/submissions/${sub.id}`}
                    className="text-sm text-[#1A3C6E] font-medium hover:underline">
                    批改 →
                  </a>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-center text-gray-400 py-8">目前沒有待批改的作業 🎉</p>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
