'use client'

import { useState, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Video, Square, RotateCcw, Upload, Mic, MicOff } from 'lucide-react'

interface VideoRecorderProps {
  mode?: 'video' | 'audio'
  onRecordingComplete: (blob: Blob, type: 'video' | 'audio') => void
}

export function VideoRecorder({ mode = 'video', onRecordingComplete }: VideoRecorderProps) {
  const [recording, setRecording] = useState(false)
  const [preview, setPreview] = useState<string | null>(null)
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null)
  const [duration, setDuration] = useState(0)
  const videoRef = useRef<HTMLVideoElement>(null)
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const chunksRef = useRef<Blob[]>([])
  const timerRef = useRef<ReturnType<typeof setInterval> | undefined>(undefined)

  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach(t => t.stop())
      clearInterval(timerRef.current)
    }
  }, [])

  const startRecording = async () => {
    try {
      const constraints = mode === 'video'
        ? { video: true, audio: true }
        : { audio: true }

      const stream = await navigator.mediaDevices.getUserMedia(constraints)
      streamRef.current = stream

      if (videoRef.current && mode === 'video') {
        videoRef.current.srcObject = stream
        videoRef.current.muted = true
        videoRef.current.play()
      }

      const mimeType = mode === 'video'
        ? (MediaRecorder.isTypeSupported('video/webm;codecs=vp9') ? 'video/webm;codecs=vp9' : 'video/webm')
        : 'audio/webm'

      const recorder = new MediaRecorder(stream, { mimeType })
      mediaRecorderRef.current = recorder
      chunksRef.current = []

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data)
      }

      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: mimeType })
        setRecordedBlob(blob)
        const url = URL.createObjectURL(blob)
        setPreview(url)
        stream.getTracks().forEach(t => t.stop())
      }

      recorder.start(1000)
      setRecording(true)
      setDuration(0)

      timerRef.current = setInterval(() => {
        setDuration(d => d + 1)
      }, 1000)
    } catch (err) {
      console.error('無法開啟攝影機/麥克風:', err)
      alert('無法存取攝影機或麥克風，請確認瀏覽器權限。')
    }
  }

  const stopRecording = () => {
    mediaRecorderRef.current?.stop()
    setRecording(false)
    clearInterval(timerRef.current)
  }

  const reset = () => {
    setPreview(null)
    setRecordedBlob(null)
    setDuration(0)
    if (videoRef.current) videoRef.current.srcObject = null
  }

  const handleConfirm = () => {
    if (recordedBlob) onRecordingComplete(recordedBlob, mode)
  }

  const formatTime = (s: number) => `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, '0')}`

  return (
    <div className="space-y-4">
      {mode === 'video' && (
        <div className="aspect-video w-full rounded-xl overflow-hidden bg-black">
          {preview ? (
            <video src={preview} controls className="w-full h-full" />
          ) : (
            <video ref={videoRef} className="w-full h-full" muted />
          )}
        </div>
      )}

      {mode === 'audio' && preview && (
        <audio src={preview} controls className="w-full" />
      )}

      <div className="flex items-center gap-3">
        {!recording && !preview && (
          <Button onClick={startRecording} className="flex-1">
            {mode === 'video' ? <Video className="mr-2 h-4 w-4" /> : <Mic className="mr-2 h-4 w-4" />}
            開始錄製
          </Button>
        )}

        {recording && (
          <Button onClick={stopRecording} variant="destructive" className="flex-1">
            <Square className="mr-2 h-4 w-4" />
            停止 ({formatTime(duration)})
          </Button>
        )}

        {preview && (
          <>
            <Button variant="outline" onClick={reset}>
              <RotateCcw className="mr-2 h-4 w-4" /> 重錄
            </Button>
            <Button onClick={handleConfirm} className="flex-1">
              <Upload className="mr-2 h-4 w-4" /> 使用這段錄音
            </Button>
          </>
        )}
      </div>

      {recording && (
        <div className="flex items-center gap-2 text-red-500">
          <div className="h-2 w-2 rounded-full bg-red-500 animate-pulse" />
          <span className="text-sm font-medium">錄製中 {formatTime(duration)}</span>
        </div>
      )}
    </div>
  )
}
