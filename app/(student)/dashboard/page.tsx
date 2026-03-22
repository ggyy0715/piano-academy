import { createClient } from '@/lib/supabase/server'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ProgressRing } from '@/components/progress-ring'
import { BadgeCard } from '@/components/badge-card'
import { Button } from '@/components/ui/button'
import { BookOpen, Upload, MessageSquare, Clock, Calendar, Trophy } from 'lucide-react'
import Link from 'next/link'
import { getSubscriptionLabel, formatDate } from '@/lib/utils'

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user: authUser } } = await supabase.auth.getUser()
  if (!authUser) return null

  const { data: user } = await supabase.from('users').select('*').eq('id', authUser.id).single()

  // Get progress per level
  const { data: progressData } = await supabase
    .from('lesson_progress')
    .select('*, lesson:lessons(course_id, course:courses(level))')
    .eq('user_id', authUser.id)

  // Get pending submissions
  const { data: pendingSubmissions } = await supabase
    .from('submissions')
    .select('*, assignment:assignments(title, course:courses(title))')
    .eq('user_id', authUser.id)
    .eq('status', 'pending')
    .limit(3)

  // Get recent feedback
  const { data: recentFeedback } = await supabase
    .from('feedback')
    .select('*, submission:submissions(assignment:assignments(title)), teacher:users(full_name)')
    .eq('submission.user_id', authUser.id)
    .order('created_at', { ascending: false })
    .limit(3)

  // Get badges
  const { data: userBadges } = await supabase
    .from('user_badges')
    .select('*, badge:badges(*)')
    .eq('user_id', authUser.id)
    .limit(4)

  // Get next booking (VIP)
  const { data: nextBooking } = await supabase
    .from('bookings')
    .select('*')
    .eq('user_id', authUser.id)
    .eq('status', 'confirmed')
    .gte('booking_date', new Date().toISOString().split('T')[0])
    .order('booking_date')
    .limit(1)
    .single()

  // Calculate progress per level (1-5)
  const levelProgress = [1, 2, 3, 4, 5].map(level => {
    const levelLessons = progressData?.filter((p: any) => p.lesson?.course?.level === level) ?? []
    const completed = levelLessons.filter((p: any) => p.status === 'completed').length
    const total = levelLessons.length
    return { level, completed, total, pct: total > 0 ? Math.round((completed / total) * 100) : 0 }
  })

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            你好，{user?.full_name?.split(' ')[0] ?? '同學'} 👋
          </h1>
          <div className="flex items-center gap-2 mt-1">
            <Badge variant={user?.subscription_tier ? 'default' : 'secondary'}>
              {getSubscriptionLabel(user?.subscription_tier)}
            </Badge>
            {!user?.subscription_tier && (
              <Link href="/pricing">
                <Button size="sm" variant="outline">升級方案</Button>
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { icon: BookOpen, label: '已完成課堂', value: progressData?.filter((p: any) => p.status === 'completed').length ?? 0, color: 'text-blue-600 bg-blue-50' },
          { icon: Upload, label: '已提交作業', value: pendingSubmissions?.length ?? 0, color: 'text-orange-600 bg-orange-50' },
          { icon: MessageSquare, label: '收到反饋', value: recentFeedback?.length ?? 0, color: 'text-green-600 bg-green-50' },
          { icon: Trophy, label: '獲得徽章', value: userBadges?.length ?? 0, color: 'text-yellow-600 bg-yellow-50' },
        ].map(({ icon: Icon, label, value, color }) => (
          <Card key={label}>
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

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Level progress */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>學習進度</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-6 justify-around">
              {levelProgress.map(({ level, pct, completed, total }) => (
                <ProgressRing
                  key={level}
                  percentage={pct}
                  label={`Level ${level}${total > 0 ? ` (${completed}/${total})` : ' (未解鎖)'}`}
                  color={pct === 100 ? '#16a34a' : '#1A3C6E'}
                />
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Next booking (VIP) */}
        {nextBooking ? (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5" /> 下一堂實體課
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-4">
                <div className="text-3xl font-bold text-[#1A3C6E] mb-1">
                  {nextBooking.start_time}
                </div>
                <div className="text-gray-500 mb-4">{formatDate(nextBooking.booking_date)}</div>
                <Badge variant="success">已確認</Badge>
              </div>
            </CardContent>
          </Card>
        ) : (
          <Card className="border-dashed">
            <CardContent className="flex flex-col items-center justify-center py-12 text-center">
              <Calendar className="h-10 w-10 text-gray-300 mb-3" />
              <p className="text-gray-500 text-sm mb-4">
                {user?.subscription_tier === 'vip' ? '尚未預約實體課' : 'VIP 方案才能預約實體課'}
              </p>
              {user?.subscription_tier === 'vip' ? (
                <Link href="/bookings"><Button size="sm">立即預約</Button></Link>
              ) : (
                <Link href="/pricing"><Button size="sm" variant="outline">升級 VIP</Button></Link>
              )}
            </CardContent>
          </Card>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent feedback */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>最新反饋</CardTitle>
            <Link href="/feedback"><Button variant="ghost" size="sm">查看全部</Button></Link>
          </CardHeader>
          <CardContent className="space-y-3">
            {recentFeedback && recentFeedback.length > 0 ? (
              recentFeedback.map((fb: any) => (
                <div key={fb.id} className="flex items-start gap-3 rounded-lg border border-gray-100 p-3">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {fb.submission?.assignment?.title ?? '作業'}
                    </p>
                    <p className="text-xs text-gray-500">
                      {fb.teacher?.full_name} · {formatDate(fb.created_at)}
                    </p>
                  </div>
                  {fb.rating && (
                    <div className="flex items-center gap-0.5">
                      <span className="text-yellow-400">★</span>
                      <span className="text-sm font-medium">{fb.rating}</span>
                    </div>
                  )}
                </div>
              ))
            ) : (
              <div className="py-8 text-center text-gray-400 text-sm">尚未收到任何反饋</div>
            )}
          </CardContent>
        </Card>

        {/* Badges */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>成就徽章</CardTitle>
            <Link href="/badges"><Button variant="ghost" size="sm">查看全部</Button></Link>
          </CardHeader>
          <CardContent>
            {userBadges && userBadges.length > 0 ? (
              <div className="grid grid-cols-2 gap-3">
                {userBadges.map((ub: any) => (
                  <BadgeCard key={ub.badge_id} userBadge={ub} />
                ))}
              </div>
            ) : (
              <div className="py-8 text-center text-gray-400 text-sm">完成課程以獲得徽章！</div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
