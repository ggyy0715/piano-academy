'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { VideoUploader } from '@/components/video-uploader'
import { VideoPlayer } from '@/components/video-player'
import { Upload, X, Clock, CheckCircle, AlertCircle } from 'lucide-react'
import { formatDate } from '@/lib/utils'

const statusConfig = {
  pending: { label: '批改中', variant: 'warning' as const, icon: Clock },
  reviewed: { label: '已批改', variant: 'success' as const, icon: CheckCircle },
  revision_needed: { label: '需修改', variant: 'destructive' as const, icon: AlertCircle },
}

export default function SubmissionsPage() {
  const [submissions, setSubmissions] = useState<any[]>([])
  const [assignments, setAssignments] = useState<any[]>([])
  const [showUpload, setShowUpload] = useState(false)
  const [selectedAssignment, setSelectedAssignment] = useState('')
  const [notes, setNotes] = useState('')
  const [videoUrl, setVideoUrl] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const [{ data: subs }, { data: assigns }] = await Promise.all([
      supabase.from('submissions')
        .select('*, assignment:assignments(title, course:courses(title))')
        .eq('user_id', user.id)
        .order('submitted_at', { ascending: false }),
      supabase.from('assignments').select('*, course:courses(title)').order('sort_order'),
    ])

    setSubmissions(subs ?? [])
    setAssignments(assigns ?? [])
    setLoading(false)
  }

  const handleSubmit = async () => {
    if (!videoUrl || !selectedAssignment) { alert('請選擇作業並上傳影片'); return }
    setSubmitting(true)
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    await supabase.from('submissions').insert({
      user_id: user.id,
      assignment_id: selectedAssignment,
      video_url: videoUrl,
      student_notes: notes,
      status: 'pending',
    })

    setShowUpload(false)
    setVideoUrl('')
    setNotes('')
    setSelectedAssignment('')
    loadData()
    setSubmitting(false)
  }

  if (loading) {
    return <div className="flex items-center justify-center h-64">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#1A3C6E] border-t-transparent" />
    </div>
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">我的作業</h1>
          <p className="text-gray-500 mt-1">上傳練習影片，等待老師個人化反饋</p>
        </div>
        <Button onClick={() => setShowUpload(!showUpload)}>
          {showUpload ? <><X className="mr-2 h-4 w-4" /> 取消</> : <><Upload className="mr-2 h-4 w-4" /> 提交新作業</>}
        </Button>
      </div>

      {/* Upload form */}
      {showUpload && (
        <Card>
          <CardHeader>
            <CardTitle>提交練習影片</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label>選擇作業</Label>
              <select
                className="mt-1 flex h-10 w-full rounded-md border border-gray-300 bg-white px-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#1A3C6E]"
                value={selectedAssignment}
                onChange={e => setSelectedAssignment(e.target.value)}
              >
                <option value="">請選擇...</option>
                {assignments.map((a: any) => (
                  <option key={a.id} value={a.id}>
                    [{a.course?.title}] {a.title}
                  </option>
                ))}
              </select>
            </div>

            <VideoUploader onUploadComplete={setVideoUrl} />

            <div>
              <Label>附加說明（選填）</Label>
              <Textarea
                className="mt-1"
                rows={3}
                placeholder="告訴老師你想要獲得哪方面的反饋，或是你遇到了什麼困難..."
                value={notes}
                onChange={e => setNotes(e.target.value)}
              />
            </div>

            <Button onClick={handleSubmit} disabled={submitting || !videoUrl} className="w-full">
              {submitting ? '提交中...' : '確認提交作業'}
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Submissions list */}
      {submissions.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center py-16 text-center">
            <Upload className="h-12 w-12 text-gray-300 mb-4" />
            <h3 className="text-lg font-medium text-gray-700 mb-2">還沒有提交過作業</h3>
            <p className="text-gray-400 text-sm mb-4">上傳你的練習影片，老師會在 24-72 小時內給予反饋</p>
            <Button onClick={() => setShowUpload(true)}>提交第一份作業</Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {submissions.map((sub: any) => {
            const status = statusConfig[sub.status as keyof typeof statusConfig]
            const StatusIcon = status.icon
            return (
              <Card key={sub.id}>
                <CardContent className="p-5">
                  <div className="flex items-start gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <Badge variant={status.variant} className="flex items-center gap-1">
                          <StatusIcon className="h-3 w-3" /> {status.label}
                        </Badge>
                        <span className="text-xs text-gray-400">{formatDate(sub.submitted_at)}</span>
                      </div>
                      <h3 className="font-semibold text-gray-900">{sub.assignment?.title}</h3>
                      <p className="text-sm text-gray-500">{sub.assignment?.course?.title}</p>
                      {sub.student_notes && (
                        <p className="text-sm text-gray-600 mt-2 bg-gray-50 rounded p-2">{sub.student_notes}</p>
                      )}
                    </div>
                  </div>
                  {sub.video_url && (
                    <div className="mt-4">
                      <VideoPlayer videoUrl={sub.video_url} />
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
