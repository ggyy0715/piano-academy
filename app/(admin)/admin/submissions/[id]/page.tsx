'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { VideoPlayer } from '@/components/video-player'
import { FeedbackForm, type FeedbackData } from '@/components/feedback-form'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ArrowLeft } from 'lucide-react'
import { formatDate } from '@/lib/utils'
import Link from 'next/link'

export default function SubmissionDetailPage() {
  const params = useParams()
  const router = useRouter()
  const [submission, setSubmission] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [submitted, setSubmitted] = useState(false)

  useEffect(() => {
    loadSubmission()
  }, [])

  const loadSubmission = async () => {
    const supabase = createClient()
    const { data } = await supabase
      .from('submissions')
      .select(`
        *,
        user:users(full_name, email),
        assignment:assignments(title, description, requirements, course:courses(title, level)),
        feedback(*, teacher:users!feedback_teacher_id_fkey(full_name))
      `)
      .eq('id', params.id)
      .single()

    setSubmission(data)
    setLoading(false)
  }

  const handleFeedbackSubmit = async (data: FeedbackData) => {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    let videoUrl: string | undefined
    let audioUrl: string | undefined

    // Upload video if recorded
    if (data.videoBlob) {
      const uploadRes = await fetch('/api/upload/presign', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          filename: `feedback-${Date.now()}.webm`,
          contentType: 'video/webm',
          size: data.videoBlob.size,
          folder: 'feedback',
        }),
      })
      const { uploadUrl, publicUrl } = await uploadRes.json()
      await fetch(uploadUrl, { method: 'PUT', body: data.videoBlob, headers: { 'Content-Type': 'video/webm' } })
      videoUrl = publicUrl
    }

    // Upload audio if recorded
    if (data.audioBlob) {
      const uploadRes = await fetch('/api/upload/presign', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          filename: `feedback-audio-${Date.now()}.webm`,
          contentType: 'audio/webm',
          size: data.audioBlob.size,
          folder: 'feedback',
        }),
      })
      const { uploadUrl, publicUrl } = await uploadRes.json()
      await fetch(uploadUrl, { method: 'PUT', body: data.audioBlob, headers: { 'Content-Type': 'audio/webm' } })
      audioUrl = publicUrl
    }

    // Save feedback
    await supabase.from('feedback').insert({
      submission_id: data.submissionId,
      teacher_id: user.id,
      rating: data.rating,
      text_feedback: data.textFeedback,
      strengths: data.strengths,
      improvements: data.improvements,
      next_steps: data.nextSteps,
      video_url: videoUrl,
      audio_url: audioUrl,
    })

    // Update submission status
    await supabase.from('submissions').update({ status: 'reviewed', reviewed_at: new Date().toISOString() }).eq('id', data.submissionId)

    // Notify via API
    await fetch('/api/notifications', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: 'feedback_ready', submissionId: data.submissionId }),
    })

    setSubmitted(true)
    setTimeout(() => router.push('/admin/submissions'), 2000)
  }

  if (loading) {
    return <div className="flex items-center justify-center h-64">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#1A3C6E] border-t-transparent" />
    </div>
  }

  if (!submission) return <div>找不到作業</div>

  if (submitted) {
    return (
      <div className="flex flex-col items-center py-20 text-center">
        <div className="h-16 w-16 rounded-full bg-green-100 flex items-center justify-center mb-4">
          <svg className="h-8 w-8 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h2 className="text-xl font-bold text-gray-900 mb-2">反饋已提交！</h2>
        <p className="text-gray-500">學生將收到通知，正在返回列表...</p>
      </div>
    )
  }

  const hasFeedback = submission.feedback && submission.feedback.length > 0

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/admin/submissions">
          <Button variant="ghost" size="sm"><ArrowLeft className="mr-1 h-4 w-4" /> 返回列表</Button>
        </Link>
        <h1 className="text-xl font-bold text-gray-900">批改作業</h1>
        <Badge variant={submission.status === 'reviewed' ? 'success' : 'warning'}>
          {submission.status === 'reviewed' ? '已批改' : '待批改'}
        </Badge>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Student submission */}
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>學生資訊</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500">學生</span>
                <span className="font-medium">{submission.user?.full_name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">課程</span>
                <span>Level {submission.assignment?.course?.level} · {submission.assignment?.course?.title}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">作業</span>
                <span>{submission.assignment?.title}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">提交時間</span>
                <span>{formatDate(submission.submitted_at)}</span>
              </div>
            </CardContent>
          </Card>

          {submission.assignment?.requirements && (
            <Card>
              <CardHeader><CardTitle>作業要求</CardTitle></CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600">{submission.assignment.requirements}</p>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader><CardTitle>學生練習影片</CardTitle></CardHeader>
            <CardContent>
              <VideoPlayer videoUrl={submission.video_url} />
              {submission.student_notes && (
                <div className="mt-4 bg-gray-50 rounded-lg p-3">
                  <p className="text-xs text-gray-500 mb-1">學生附言：</p>
                  <p className="text-sm text-gray-600">{submission.student_notes}</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Feedback form or existing feedback */}
        <div>
          {hasFeedback ? (
            <Card>
              <CardHeader><CardTitle>已提交的反饋</CardTitle></CardHeader>
              <CardContent>
                <p className="text-sm text-gray-500">此作業已批改完畢。</p>
                {submission.feedback[0]?.text_feedback && (
                  <p className="mt-3 text-sm text-gray-700">{submission.feedback[0].text_feedback}</p>
                )}
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardHeader><CardTitle>給予反饋</CardTitle></CardHeader>
              <CardContent>
                <FeedbackForm
                  submissionId={submission.id}
                  onSubmit={handleFeedbackSubmit}
                />
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
