'use client'

import { useState, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { Upload, Video, X, CheckCircle } from 'lucide-react'

interface VideoUploaderProps {
  onUploadComplete: (videoUrl: string) => void
  maxSizeMB?: number
  maxDurationSeconds?: number
}

export function VideoUploader({ onUploadComplete, maxSizeMB = 500, maxDurationSeconds = 300 }: VideoUploaderProps) {
  const [file, setFile] = useState<File | null>(null)
  const [uploading, setUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const [done, setDone] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0]
    if (!selected) return
    setError(null)

    const maxBytes = maxSizeMB * 1024 * 1024
    if (selected.size > maxBytes) {
      setError(`影片大小不能超過 ${maxSizeMB}MB`)
      return
    }

    if (!['video/mp4', 'video/quicktime', 'video/webm'].includes(selected.type)) {
      setError('僅支援 MP4、MOV、WebM 格式')
      return
    }

    setFile(selected)
  }

  const handleUpload = async () => {
    if (!file) return
    setUploading(true)
    setUploadProgress(0)
    setError(null)

    try {
      // 1. Get presigned upload URL
      const res = await fetch('/api/upload/presign', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          filename: file.name,
          contentType: file.type,
          size: file.size,
        }),
      })

      if (!res.ok) throw new Error('無法取得上傳權限')
      const { uploadUrl, publicUrl } = await res.json()

      // 2. Upload directly to R2 with progress tracking
      await new Promise<void>((resolve, reject) => {
        const xhr = new XMLHttpRequest()
        xhr.upload.onprogress = (e) => {
          if (e.lengthComputable) {
            setUploadProgress(Math.round((e.loaded / e.total) * 100))
          }
        }
        xhr.onload = () => {
          if (xhr.status >= 200 && xhr.status < 300) resolve()
          else reject(new Error('上傳失敗'))
        }
        xhr.onerror = () => reject(new Error('網路錯誤'))
        xhr.open('PUT', uploadUrl)
        xhr.setRequestHeader('Content-Type', file.type)
        xhr.send(file)
      })

      setDone(true)
      onUploadComplete(publicUrl)
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : '上傳失敗，請重試'
      setError(message)
    } finally {
      setUploading(false)
    }
  }

  const reset = () => {
    setFile(null)
    setUploadProgress(0)
    setDone(false)
    setError(null)
    if (inputRef.current) inputRef.current.value = ''
  }

  if (done) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-xl border-2 border-green-200 bg-green-50 p-8">
        <CheckCircle className="h-12 w-12 text-green-500" />
        <p className="text-green-700 font-medium">影片上傳成功！</p>
        <Button variant="outline" size="sm" onClick={reset}>重新選擇</Button>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div
        onClick={() => !file && inputRef.current?.click()}
        className={`flex flex-col items-center gap-3 rounded-xl border-2 border-dashed p-8 transition-colors ${
          file ? 'border-[#1A3C6E] bg-blue-50' : 'border-gray-300 bg-gray-50 cursor-pointer hover:border-[#1A3C6E] hover:bg-blue-50'
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept="video/mp4,video/quicktime,video/webm"
          className="hidden"
          onChange={handleFileSelect}
        />

        {file ? (
          <>
            <Video className="h-10 w-10 text-[#1A3C6E]" />
            <div className="text-center">
              <p className="font-medium text-gray-900">{file.name}</p>
              <p className="text-sm text-gray-500">{(file.size / 1024 / 1024).toFixed(1)} MB</p>
            </div>
            <button onClick={(e) => { e.stopPropagation(); reset() }} className="text-gray-400 hover:text-gray-600">
              <X className="h-5 w-5" />
            </button>
          </>
        ) : (
          <>
            <Upload className="h-10 w-10 text-gray-400" />
            <div className="text-center">
              <p className="font-medium text-gray-700">點擊上傳練習影片</p>
              <p className="text-sm text-gray-500">MP4、MOV、WebM，最大 {maxSizeMB}MB，最長 {maxDurationSeconds / 60} 分鐘</p>
            </div>
          </>
        )}
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      {uploading && (
        <div className="space-y-2">
          <div className="flex justify-between text-sm text-gray-600">
            <span>上傳中...</span>
            <span>{uploadProgress}%</span>
          </div>
          <Progress value={uploadProgress} />
        </div>
      )}

      {file && !uploading && (
        <Button onClick={handleUpload} className="w-full">
          <Upload className="mr-2 h-4 w-4" /> 上傳影片
        </Button>
      )}
    </div>
  )
}
