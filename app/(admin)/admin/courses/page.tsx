'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Plus, Edit, Eye, EyeOff, BookOpen } from 'lucide-react'

export default function AdminCoursesPage() {
  const [courses, setCourses] = useState<any[]>([])
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState({ title: '', slug: '', description: '', level: '1', required_tier: 'explorer' })
  const [saving, setSaving] = useState(false)

  useEffect(() => { loadCourses() }, [])

  const loadCourses = async () => {
    const supabase = createClient()
    const { data } = await supabase.from('courses').select('*, lessons(id, is_published)').order('level').order('sort_order')
    setCourses(data ?? [])
  }

  const handleSave = async () => {
    setSaving(true)
    const supabase = createClient()
    const payload = { ...form, level: parseInt(form.level) }

    if (editingId) {
      await supabase.from('courses').update(payload).eq('id', editingId)
    } else {
      await supabase.from('courses').insert({ ...payload, is_published: false })
    }

    setShowForm(false)
    setEditingId(null)
    setForm({ title: '', slug: '', description: '', level: '1', required_tier: 'explorer' })
    loadCourses()
    setSaving(false)
  }

  const togglePublish = async (id: string, current: boolean) => {
    const supabase = createClient()
    await supabase.from('courses').update({ is_published: !current }).eq('id', id)
    loadCourses()
  }

  const startEdit = (course: any) => {
    setForm({
      title: course.title,
      slug: course.slug,
      description: course.description ?? '',
      level: String(course.level),
      required_tier: course.required_tier,
    })
    setEditingId(course.id)
    setShowForm(true)
  }

  const levelColors: Record<string, string> = {
    '1': 'bg-green-100 text-green-700',
    '2': 'bg-blue-100 text-blue-700',
    '3': 'bg-purple-100 text-purple-700',
    '4': 'bg-orange-100 text-orange-700',
    '5': 'bg-red-100 text-red-700',
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">課程管理</h1>
          <p className="text-gray-500 mt-1">建立和管理課程內容</p>
        </div>
        <Button onClick={() => { setShowForm(!showForm); setEditingId(null); setForm({ title: '', slug: '', description: '', level: '1', required_tier: 'explorer' }) }}>
          <Plus className="mr-2 h-4 w-4" /> 新增課程
        </Button>
      </div>

      {showForm && (
        <Card>
          <CardContent className="p-6 space-y-4">
            <h2 className="font-semibold text-gray-900">{editingId ? '編輯課程' : '新增課程'}</h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>課程名稱</Label>
                <Input className="mt-1" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} placeholder="鋼琴基礎入門" />
              </div>
              <div>
                <Label>URL Slug</Label>
                <Input className="mt-1" value={form.slug} onChange={e => setForm(f => ({ ...f, slug: e.target.value }))} placeholder="piano-basics" />
              </div>
              <div>
                <Label>Level</Label>
                <select className="mt-1 flex h-10 w-full rounded-md border border-gray-300 bg-white px-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#1A3C6E]"
                  value={form.level} onChange={e => setForm(f => ({ ...f, level: e.target.value }))}>
                  {[1, 2, 3, 4, 5].map(l => <option key={l} value={l}>Level {l}</option>)}
                </select>
              </div>
              <div>
                <Label>需要方案</Label>
                <select className="mt-1 flex h-10 w-full rounded-md border border-gray-300 bg-white px-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#1A3C6E]"
                  value={form.required_tier} onChange={e => setForm(f => ({ ...f, required_tier: e.target.value }))}>
                  <option value="explorer">Explorer</option>
                  <option value="guided">Guided</option>
                  <option value="vip">VIP</option>
                </select>
              </div>
            </div>
            <div>
              <Label>課程描述</Label>
              <Textarea className="mt-1" rows={3} value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
            </div>
            <div className="flex gap-3">
              <Button onClick={handleSave} disabled={saving || !form.title || !form.slug}>
                {saving ? '儲存中...' : '儲存'}
              </Button>
              <Button variant="outline" onClick={() => setShowForm(false)}>取消</Button>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="space-y-3">
        {courses.map((course: any) => {
          const publishedLessons = course.lessons?.filter((l: any) => l.is_published).length ?? 0
          const totalLessons = course.lessons?.length ?? 0

          return (
            <Card key={course.id}>
              <CardContent className="p-4">
                <div className="flex items-center gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-0.5 rounded text-xs font-bold ${levelColors[String(course.level)]}`}>
                        Level {course.level}
                      </span>
                      <h3 className="font-semibold text-gray-900">{course.title}</h3>
                      <Badge variant={course.is_published ? 'success' : 'secondary'}>
                        {course.is_published ? '已發布' : '草稿'}
                      </Badge>
                    </div>
                    <p className="text-sm text-gray-500 mt-0.5">
                      {publishedLessons}/{totalLessons} 課堂 · 需要 {course.required_tier} 方案 · /{course.slug}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button size="sm" variant="ghost" onClick={() => startEdit(course)}>
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => togglePublish(course.id, course.is_published)}>
                      {course.is_published ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {courses.length === 0 && (
        <div className="flex flex-col items-center py-16 text-center">
          <BookOpen className="h-12 w-12 text-gray-300 mb-4" />
          <p className="text-gray-500">尚無課程，點擊「新增課程」開始建立</p>
        </div>
      )}
    </div>
  )
}
