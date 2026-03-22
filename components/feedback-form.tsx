'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { VideoRecorder } from '@/components/video-recorder'
import { Star, Video, Mic, FileText } from 'lucide-react'

interface FeedbackFormProps {
  submissionId: string
  onSubmit: (data: FeedbackData) => Promise<void>
}

export interface FeedbackData {
  submissionId: string
  rating: number
  strengths: string
  improvements: string
  nextSteps: string
  textFeedback: string
  videoBlob?: Blob
  audioBlob?: Blob
}

type FeedbackMode = 'text' | 'video' | 'audio'

export function FeedbackForm({ submissionId, onSubmit }: FeedbackFormProps) {
  const [mode, setMode] = useState<FeedbackMode>('text')
  const [rating, setRating] = useState(0)
  const [strengths, setStrengths] = useState('')
  const [improvements, setImprovements] = useState('')
  const [nextSteps, setNextSteps] = useState('')
  const [textFeedback, setTextFeedback] = useState('')
  const [videoBlob, setVideoBlob] = useState<Blob | undefined>()
  const [audioBlob, setAudioBlob] = useState<Blob | undefined>()
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async () => {
    if (rating === 0) { alert('請給予評分'); return }
    setSubmitting(true)
    try {
      await onSubmit({ submissionId, rating, strengths, improvements, nextSteps, textFeedback, videoBlob, audioBlob })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Rating */}
      <div>
        <Label className="mb-2 block">整體評分</Label>
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map((star) => (
            <button key={star} onClick={() => setRating(star)}>
              <Star className={`h-8 w-8 transition-colors ${star <= rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`} />
            </button>
          ))}
        </div>
      </div>

      {/* Feedback mode tabs */}
      <div>
        <Label className="mb-2 block">反饋方式</Label>
        <div className="flex gap-2">
          {(['text', 'video', 'audio'] as FeedbackMode[]).map((m) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium border transition-colors ${
                mode === m ? 'bg-[#1A3C6E] text-white border-[#1A3C6E]' : 'border-gray-300 text-gray-600 hover:border-[#1A3C6E]'
              }`}
            >
              {m === 'text' && <><FileText className="h-4 w-4" /> 文字</>}
              {m === 'video' && <><Video className="h-4 w-4" /> 影片</>}
              {m === 'audio' && <><Mic className="h-4 w-4" /> 語音</>}
            </button>
          ))}
        </div>
      </div>

      {/* Mode content */}
      {mode === 'text' && (
        <div>
          <Label>文字反饋</Label>
          <Textarea
            className="mt-1"
            rows={4}
            placeholder="詳細的文字反饋（可以引用影片時間點，例如：0:45 處你的手型很好）"
            value={textFeedback}
            onChange={(e) => setTextFeedback(e.target.value)}
          />
        </div>
      )}

      {mode === 'video' && (
        <VideoRecorder
          mode="video"
          onRecordingComplete={(blob) => setVideoBlob(blob)}
        />
      )}

      {mode === 'audio' && (
        <VideoRecorder
          mode="audio"
          onRecordingComplete={(blob) => setAudioBlob(blob)}
        />
      )}

      {/* Structured feedback */}
      <div className="space-y-4 rounded-xl border border-gray-200 p-4">
        <h3 className="font-semibold text-gray-900">結構化反饋</h3>
        <div>
          <Label>做得好的地方</Label>
          <Textarea
            className="mt-1"
            rows={2}
            placeholder="學生值得讚揚的地方..."
            value={strengths}
            onChange={(e) => setStrengths(e.target.value)}
          />
        </div>
        <div>
          <Label>需要改進的地方</Label>
          <Textarea
            className="mt-1"
            rows={2}
            placeholder="需要注意和改進的技巧..."
            value={improvements}
            onChange={(e) => setImprovements(e.target.value)}
          />
        </div>
        <div>
          <Label>下一步練習建議</Label>
          <Textarea
            className="mt-1"
            rows={2}
            placeholder="具體的練習建議和目標..."
            value={nextSteps}
            onChange={(e) => setNextSteps(e.target.value)}
          />
        </div>
      </div>

      <Button onClick={handleSubmit} disabled={submitting} className="w-full" size="lg">
        {submitting ? '提交中...' : '提交反饋'}
      </Button>
    </div>
  )
}
