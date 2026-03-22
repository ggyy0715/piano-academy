import { createClient } from '@/lib/supabase/server'
import { notFound, redirect } from 'next/navigation'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { CheckCircle, PlayCircle, Clock, FileText, Lock } from 'lucide-react'
import Link from 'next/link'
import { canAccessTier, formatDuration } from '@/lib/utils'

export default async function CourseDetailPage({ params }: { params: { slug: string } }) {
  const supabase = await createClient()
  const { data: { user: authUser } } = await supabase.auth.getUser()
  if (!authUser) redirect('/login')

  const { data: user } = await supabase.from('users').select('*').eq('id', authUser.id).single()

  const { data: course } = await supabase
    .from('courses')
    .select(`*, lessons(*)`)
    .eq('slug', params.slug)
    .eq('is_published', true)
    .single()

  if (!course) notFound()

  const accessible = canAccessTier(user?.subscription_tier, course.required_tier)

  const lessons = course.lessons?.filter((l: any) => l.is_published).sort((a: any, b: any) => a.sort_order - b.sort_order) ?? []

  const { data: progress } = await supabase
    .from('lesson_progress')
    .select('*')
    .eq('user_id', authUser.id)
    .in('lesson_id', lessons.map((l: any) => l.id))

  const progressMap = new Map(progress?.map((p: any) => [p.lesson_id, p]) ?? [])
  const completedCount = progress?.filter((p: any) => p.status === 'completed').length ?? 0
  const progressPct = lessons.length > 0 ? (completedCount / lessons.length) * 100 : 0

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Course header */}
      <div className="rounded-2xl bg-gradient-to-br from-[#1A3C6E] to-[#163266] p-8 text-white">
        <Badge className="mb-4 bg-white/20 text-white border-white/30">Level {course.level}</Badge>
        <h1 className="text-3xl font-bold mb-3">{course.title}</h1>
        {course.description && <p className="text-blue-100 mb-6">{course.description}</p>}
        <div className="flex items-center gap-6 text-sm text-blue-200">
          <span>{lessons.length} 課堂</span>
          <span>{completedCount} 已完成</span>
        </div>
        <div className="mt-4">
          <div className="flex justify-between text-xs text-blue-200 mb-2">
            <span>整體進度</span>
            <span>{Math.round(progressPct)}%</span>
          </div>
          <div className="h-2 w-full rounded-full bg-white/20">
            <div className="h-full rounded-full bg-white transition-all" style={{ width: `${progressPct}%` }} />
          </div>
        </div>
      </div>

      {/* Lessons list */}
      <Card>
        <CardContent className="p-0">
          {lessons.map((lesson: any, i: number) => {
            const lp = progressMap.get(lesson.id)
            const isCompleted = lp?.status === 'completed'
            const isInProgress = lp?.status === 'in_progress'

            return (
              <div key={lesson.id} className={`flex items-center gap-4 p-4 border-b border-gray-100 last:border-0 ${
                accessible ? 'hover:bg-gray-50' : ''
              }`}>
                <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
                  isCompleted ? 'bg-green-100 text-green-600' :
                  isInProgress ? 'bg-blue-100 text-blue-600' :
                  'bg-gray-100 text-gray-500'
                }`}>
                  {isCompleted ? <CheckCircle className="h-5 w-5" /> : i + 1}
                </div>

                <div className="flex-1 min-w-0">
                  <p className="font-medium text-gray-900">{lesson.title}</p>
                  <div className="flex items-center gap-3 text-xs text-gray-400 mt-0.5">
                    {lesson.duration_seconds && (
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" /> {formatDuration(lesson.duration_seconds)}
                      </span>
                    )}
                    {lesson.resources?.length > 0 && (
                      <span className="flex items-center gap-1">
                        <FileText className="h-3 w-3" /> {lesson.resources.length} 份講義
                      </span>
                    )}
                  </div>
                </div>

                {accessible ? (
                  <Link href={`/courses/${course.slug}/${lesson.id}`}>
                    <Button size="sm" variant={isCompleted ? 'secondary' : 'default'}>
                      <PlayCircle className="mr-1 h-4 w-4" />
                      {isCompleted ? '重看' : isInProgress ? '繼續' : '播放'}
                    </Button>
                  </Link>
                ) : (
                  <Lock className="h-4 w-4 text-gray-300" />
                )}
              </div>
            )
          })}
        </CardContent>
      </Card>
    </div>
  )
}
