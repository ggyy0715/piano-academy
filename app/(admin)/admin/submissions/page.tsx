import { createClient } from '@/lib/supabase/server'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Upload, Clock, CheckCircle, AlertCircle } from 'lucide-react'
import Link from 'next/link'
import { formatDate } from '@/lib/utils'

const statusConfig = {
  pending: { label: '待批改', variant: 'warning' as const, icon: Clock },
  reviewed: { label: '已批改', variant: 'success' as const, icon: CheckCircle },
  revision_needed: { label: '需修改', variant: 'destructive' as const, icon: AlertCircle },
}

export default async function AdminSubmissionsPage({
  searchParams,
}: {
  searchParams: { status?: string }
}) {
  const supabase = await createClient()
  const status = searchParams.status ?? 'pending'

  let query = supabase
    .from('submissions')
    .select(`
      *,
      user:users(full_name, email, avatar_url),
      assignment:assignments(title, course:courses(title, level))
    `)
    .order('submitted_at', { ascending: false })

  if (status !== 'all') {
    query = query.eq('status', status)
  }

  const { data: submissions } = await query

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">作業批改</h1>
          <p className="text-gray-500 mt-1">查看並批改學員提交的練習影片</p>
        </div>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2">
        {(['pending', 'reviewed', 'revision_needed', 'all'] as const).map(s => (
          <Link key={s} href={`/admin/submissions?status=${s}`}>
            <Button
              variant={status === s ? 'default' : 'outline'}
              size="sm"
            >
              {s === 'pending' ? '待批改' : s === 'reviewed' ? '已批改' : s === 'revision_needed' ? '需修改' : '全部'}
            </Button>
          </Link>
        ))}
      </div>

      {/* List */}
      {!submissions || submissions.length === 0 ? (
        <div className="flex flex-col items-center py-16 text-center">
          <Upload className="h-12 w-12 text-gray-300 mb-4" />
          <p className="text-gray-500">沒有{status === 'pending' ? '待批改的' : ''}作業</p>
        </div>
      ) : (
        <div className="space-y-3">
          {submissions.map((sub: any) => {
            const sc = statusConfig[sub.status as keyof typeof statusConfig]
            const StatusIcon = sc.icon

            return (
              <Card key={sub.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-5">
                  <div className="flex items-center gap-4">
                    <div className="h-10 w-10 rounded-full bg-[#1A3C6E] flex items-center justify-center text-white font-bold text-sm shrink-0">
                      {sub.user?.full_name?.charAt(0) ?? 'S'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="font-semibold text-gray-900">{sub.user?.full_name}</p>
                        <Badge variant={sc.variant} className="flex items-center gap-1 text-xs">
                          <StatusIcon className="h-3 w-3" /> {sc.label}
                        </Badge>
                      </div>
                      <p className="text-sm text-gray-500">
                        <span className="text-gray-400">Level {sub.assignment?.course?.level} · {sub.assignment?.course?.title}</span>
                        {' · '}
                        {sub.assignment?.title}
                      </p>
                      <p className="text-xs text-gray-400 mt-0.5">提交於 {formatDate(sub.submitted_at)}</p>
                    </div>
                    <Link href={`/admin/submissions/${sub.id}`}>
                      <Button size="sm" variant={sub.status === 'pending' ? 'default' : 'outline'}>
                        {sub.status === 'pending' ? '開始批改' : '查看'}
                      </Button>
                    </Link>
                  </div>
                  {sub.student_notes && (
                    <div className="mt-3 ml-14 bg-gray-50 rounded-lg p-3">
                      <p className="text-xs text-gray-500 mb-1">學生附言：</p>
                      <p className="text-sm text-gray-600">{sub.student_notes}</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
