import { createClient } from '@/lib/supabase/server'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { VideoPlayer } from '@/components/video-player'
import { Star, MessageSquare, ThumbsUp, Target, ArrowRight } from 'lucide-react'
import { formatDate } from '@/lib/utils'

export default async function FeedbackPage() {
  const supabase = await createClient()
  const { data: { user: authUser } } = await supabase.auth.getUser()
  if (!authUser) return null

  const { data: feedbackList } = await supabase
    .from('feedback')
    .select(`
      *,
      teacher:users!feedback_teacher_id_fkey(full_name, avatar_url),
      submission:submissions(
        video_url, student_notes,
        assignment:assignments(title, course:courses(title))
      )
    `)
    .eq('submission.user_id', authUser.id)
    .order('created_at', { ascending: false })

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">我收到的反饋</h1>
        <p className="text-gray-500 mt-1">老師對你練習影片的個人化指導</p>
      </div>

      {!feedbackList || feedbackList.length === 0 ? (
        <div className="flex flex-col items-center py-20 text-center">
          <MessageSquare className="h-12 w-12 text-gray-300 mb-4" />
          <h3 className="text-lg font-medium text-gray-700 mb-2">尚未收到任何反饋</h3>
          <p className="text-gray-400 text-sm">提交練習影片後，老師會在指定時間內給予反饋</p>
        </div>
      ) : (
        <div className="space-y-6">
          {feedbackList.map((fb: any) => (
            <Card key={fb.id} className="overflow-hidden">
              <div className="bg-gradient-to-r from-[#EEF2FF] to-blue-50 px-6 py-4 border-b border-gray-100">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-gray-900">{fb.submission?.assignment?.title}</p>
                    <p className="text-sm text-gray-500">{fb.submission?.assignment?.course?.title}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    {fb.rating && (
                      <div className="flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map(s => (
                          <Star key={s} className={`h-4 w-4 ${s <= fb.rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`} />
                        ))}
                      </div>
                    )}
                    <span className="text-xs text-gray-400">{formatDate(fb.created_at)}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2 mt-2 text-sm text-gray-600">
                  <span>老師：{fb.teacher?.full_name}</span>
                </div>
              </div>

              <CardContent className="p-6 space-y-6">
                {/* Teacher's video/audio feedback */}
                {fb.video_url && (
                  <div>
                    <h4 className="text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-100 text-blue-600 text-xs">影</span>
                      老師反饋影片
                    </h4>
                    <VideoPlayer videoUrl={fb.video_url} />
                  </div>
                )}

                {fb.audio_url && (
                  <div>
                    <h4 className="text-sm font-semibold text-gray-700 mb-2">老師語音反饋</h4>
                    <audio src={fb.audio_url} controls className="w-full" />
                  </div>
                )}

                {fb.text_feedback && (
                  <div>
                    <h4 className="text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                      <MessageSquare className="h-4 w-4 text-blue-500" /> 文字反饋
                    </h4>
                    <p className="text-gray-600 bg-gray-50 rounded-lg p-4 text-sm leading-relaxed">{fb.text_feedback}</p>
                  </div>
                )}

                {/* Structured feedback */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {fb.strengths && (
                    <div className="rounded-lg bg-green-50 border border-green-100 p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <ThumbsUp className="h-4 w-4 text-green-500" />
                        <span className="text-sm font-semibold text-green-700">做得好</span>
                      </div>
                      <p className="text-sm text-green-600">{fb.strengths}</p>
                    </div>
                  )}
                  {fb.improvements && (
                    <div className="rounded-lg bg-orange-50 border border-orange-100 p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <Target className="h-4 w-4 text-orange-500" />
                        <span className="text-sm font-semibold text-orange-700">需要改進</span>
                      </div>
                      <p className="text-sm text-orange-600">{fb.improvements}</p>
                    </div>
                  )}
                  {fb.next_steps && (
                    <div className="rounded-lg bg-blue-50 border border-blue-100 p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <ArrowRight className="h-4 w-4 text-blue-500" />
                        <span className="text-sm font-semibold text-blue-700">下一步</span>
                      </div>
                      <p className="text-sm text-blue-600">{fb.next_steps}</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
