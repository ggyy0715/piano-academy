import { createClient } from '@/lib/supabase/server'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Button } from '@/components/ui/button'
import { Lock, PlayCircle, ChevronRight } from 'lucide-react'
import Link from 'next/link'
import { canAccessTier } from '@/lib/utils'

export default async function CoursesPage() {
  const supabase = await createClient()
  const { data: { user: authUser } } = await supabase.auth.getUser()
  if (!authUser) return null

  const { data: user } = await supabase.from('users').select('*').eq('id', authUser.id).single()

  const { data: courses } = await supabase
    .from('courses')
    .select(`*, lessons(id, is_published)`)
    .eq('is_published', true)
    .order('level')

  const { data: progress } = await supabase
    .from('lesson_progress')
    .select('lesson_id, status')
    .eq('user_id', authUser.id)

  const progressMap = new Map(progress?.map((p: any) => [p.lesson_id, p.status]) ?? [])

  const levelColors: Record<number, string> = {
    1: 'bg-green-100 text-green-700',
    2: 'bg-blue-100 text-blue-700',
    3: 'bg-purple-100 text-purple-700',
    4: 'bg-orange-100 text-orange-700',
    5: 'bg-red-100 text-red-700',
  }

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">所有課程</h1>
        <p className="text-gray-500 mt-1">按 Level 系統學習，從基礎到進階</p>
      </div>

      <div className="space-y-6">
        {[1, 2, 3, 4, 5].map(level => {
          const levelCourses = courses?.filter((c: any) => c.level === level) ?? []
          if (levelCourses.length === 0) return null

          return (
            <div key={level}>
              <h2 className="text-lg font-semibold text-gray-700 mb-3 flex items-center gap-2">
                <span className={`px-2 py-0.5 rounded text-xs font-bold ${levelColors[level]}`}>
                  Level {level}
                </span>
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {levelCourses.map((course: any) => {
                  const publishedLessons = course.lessons?.filter((l: any) => l.is_published) ?? []
                  const completedCount = publishedLessons.filter((l: any) => progressMap.get(l.id) === 'completed').length
                  const progressPct = publishedLessons.length > 0 ? (completedCount / publishedLessons.length) * 100 : 0
                  const accessible = canAccessTier(user?.subscription_tier, course.required_tier)

                  return (
                    <Card key={course.id} className={`overflow-hidden transition-shadow ${accessible ? 'hover:shadow-lg' : 'opacity-75'}`}>
                      <div className="aspect-video bg-gradient-to-br from-[#1A3C6E] to-[#163266] flex items-center justify-center relative">
                        {course.thumbnail_url ? (
                          <img src={course.thumbnail_url} alt={course.title} className="w-full h-full object-cover" />
                        ) : (
                          <PlayCircle className="h-12 w-12 text-white/50" />
                        )}
                        {!accessible && (
                          <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                            <Lock className="h-8 w-8 text-white" />
                          </div>
                        )}
                      </div>
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between mb-2">
                          <h3 className="font-semibold text-gray-900 leading-snug">{course.title}</h3>
                          <Badge variant="outline" className="text-xs ml-2 shrink-0">
                            {course.required_tier}
                          </Badge>
                        </div>
                        {course.description && (
                          <p className="text-sm text-gray-500 mb-3 line-clamp-2">{course.description}</p>
                        )}
                        <div className="mb-3">
                          <div className="flex justify-between text-xs text-gray-500 mb-1">
                            <span>{completedCount}/{publishedLessons.length} 課堂</span>
                            <span>{Math.round(progressPct)}%</span>
                          </div>
                          <Progress value={progressPct} className="h-1.5" />
                        </div>
                        {accessible ? (
                          <Link href={`/courses/${course.slug}`}>
                            <Button size="sm" className="w-full">
                              {progressPct > 0 ? '繼續學習' : '開始學習'}
                              <ChevronRight className="ml-1 h-4 w-4" />
                            </Button>
                          </Link>
                        ) : (
                          <Link href="/pricing">
                            <Button size="sm" variant="outline" className="w-full">
                              <Lock className="mr-2 h-3 w-3" /> 升級解鎖
                            </Button>
                          </Link>
                        )}
                      </CardContent>
                    </Card>
                  )
                })}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
