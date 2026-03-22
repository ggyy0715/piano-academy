'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { VideoPlayer } from '@/components/video-player'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { FileText, Download, CheckCircle, ChevronLeft, ChevronRight } from 'lucide-react'
import Link from 'next/link'

export default function LessonPage() {
  const params = useParams()
  const router = useRouter()
  const [lesson, setLesson] = useState<any>(null)
  const [course, setCourse] = useState<any>(null)
  const [allLessons, setAllLessons] = useState<any[]>([])
  const [progress, setProgress] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadData()
  }, [params.lessonId])

  const loadData = async () => {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { router.push('/login'); return }

    const { data: lessonData } = await supabase
      .from('lessons')
      .select('*, course:courses(*)')
      .eq('id', params.lessonId)
      .single()

    if (!lessonData) { router.push('/courses'); return }

    setLesson(lessonData)
    setCourse(lessonData.course)

    const { data: siblings } = await supabase
      .from('lessons')
      .select('id, title, sort_order')
      .eq('course_id', lessonData.course_id)
      .eq('is_published', true)
      .order('sort_order')

    setAllLessons(siblings ?? [])

    const { data: prog } = await supabase
      .from('lesson_progress')
      .select('*')
      .eq('user_id', user.id)
      .eq('lesson_id', params.lessonId as string)
      .single()

    setProgress(prog)
    setLoading(false)

    // Mark as in_progress if not already
    if (!prog || prog.status === 'not_started') {
      await supabase.from('lesson_progress').upsert({
        user_id: user.id,
        lesson_id: params.lessonId,
        status: 'in_progress',
      }, { onConflict: 'user_id,lesson_id' })
    }
  }

  const handleProgress = async (seconds: number) => {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    await supabase.from('lesson_progress').upsert({
      user_id: user.id,
      lesson_id: params.lessonId,
      status: 'in_progress',
      watched_seconds: seconds,
    }, { onConflict: 'user_id,lesson_id' })
  }

  const handleComplete = async () => {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    await supabase.from('lesson_progress').upsert({
      user_id: user.id,
      lesson_id: params.lessonId,
      status: 'completed',
      completed_at: new Date().toISOString(),
    }, { onConflict: 'user_id,lesson_id' })
    setProgress({ ...progress, status: 'completed' })
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#1A3C6E] border-t-transparent" />
      </div>
    )
  }

  if (!lesson) return null

  const currentIndex = allLessons.findIndex(l => l.id === params.lessonId)
  const prevLesson = currentIndex > 0 ? allLessons[currentIndex - 1] : null
  const nextLesson = currentIndex < allLessons.length - 1 ? allLessons[currentIndex + 1] : null

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-gray-500">
        <Link href="/courses" className="hover:text-[#1A3C6E]">課程</Link>
        <span>/</span>
        <Link href={`/courses/${course?.slug}`} className="hover:text-[#1A3C6E]">{course?.title}</Link>
        <span>/</span>
        <span className="text-gray-900">{lesson.title}</span>
      </div>

      {/* Video player */}
      <div>
        <VideoPlayer
          videoUrl={lesson.video_url}
          lessonId={lesson.id}
          initialProgress={progress?.watched_seconds ?? 0}
          onProgress={handleProgress}
          onComplete={handleComplete}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main content */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{lesson.title}</h1>
              {lesson.description && (
                <p className="text-gray-500 mt-2">{lesson.description}</p>
              )}
            </div>
            {progress?.status === 'completed' ? (
              <Badge variant="success" className="flex items-center gap-1">
                <CheckCircle className="h-3 w-3" /> 已完成
              </Badge>
            ) : (
              <Button onClick={handleComplete} variant="outline">
                <CheckCircle className="mr-2 h-4 w-4" /> 標為完成
              </Button>
            )}
          </div>

          {/* Resources */}
          {lesson.resources && lesson.resources.length > 0 && (
            <Card>
              <CardContent className="p-4">
                <h3 className="font-semibold text-gray-900 mb-3">課程資料下載</h3>
                <div className="space-y-2">
                  {lesson.resources.map((r: any, i: number) => (
                    <a
                      key={i}
                      href={r.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-3 rounded-lg border border-gray-200 p-3 hover:bg-gray-50 transition-colors"
                    >
                      <FileText className="h-5 w-5 text-blue-500" />
                      <span className="flex-1 text-sm text-gray-700">{r.name}</span>
                      <Download className="h-4 w-4 text-gray-400" />
                    </a>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Lesson list sidebar */}
        <Card>
          <CardContent className="p-4">
            <h3 className="font-semibold text-gray-900 mb-3">課堂列表</h3>
            <div className="space-y-1 max-h-80 overflow-y-auto">
              {allLessons.map((l, i) => (
                <Link
                  key={l.id}
                  href={`/courses/${course?.slug}/${l.id}`}
                  className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors ${
                    l.id === params.lessonId ? 'bg-[#EEF2FF] text-[#1A3C6E] font-medium' : 'text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  <span className="shrink-0 text-xs text-gray-400 w-4">{i + 1}</span>
                  <span className="truncate">{l.title}</span>
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Navigation */}
      <div className="flex justify-between">
        {prevLesson ? (
          <Link href={`/courses/${course?.slug}/${prevLesson.id}`}>
            <Button variant="outline">
              <ChevronLeft className="mr-2 h-4 w-4" /> 上一課
            </Button>
          </Link>
        ) : <div />}
        {nextLesson && (
          <Link href={`/courses/${course?.slug}/${nextLesson.id}`}>
            <Button>
              下一課 <ChevronRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
        )}
      </div>
    </div>
  )
}
