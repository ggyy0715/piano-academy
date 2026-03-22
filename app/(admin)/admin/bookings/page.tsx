'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Calendar, Plus, Trash2 } from 'lucide-react'
import { formatDate } from '@/lib/utils'

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState<any[]>([])
  const [showAddSlot, setShowAddSlot] = useState(false)
  const [newDate, setNewDate] = useState('')
  const [newStart, setNewStart] = useState('10:00')
  const [newEnd, setNewEnd] = useState('11:00')
  const [saving, setSaving] = useState(false)

  useEffect(() => { loadBookings() }, [])

  const loadBookings = async () => {
    const supabase = createClient()
    const { data } = await supabase
      .from('bookings')
      .select('*, user:users(full_name, email)')
      .order('booking_date', { ascending: false })
    setBookings(data ?? [])
  }

  const addAvailability = async () => {
    if (!newDate) return
    setSaving(true)
    const supabase = createClient()

    const { data: existing } = await supabase
      .from('booking_availability')
      .select('*')
      .eq('date', newDate)
      .single()

    if (existing) {
      const updatedSlots = [...(existing.slots ?? []), { start: newStart, end: newEnd, available: true }]
      await supabase.from('booking_availability').update({ slots: updatedSlots }).eq('date', newDate)
    } else {
      await supabase.from('booking_availability').insert({
        date: newDate,
        slots: [{ start: newStart, end: newEnd, available: true }],
      })
    }

    setShowAddSlot(false)
    setSaving(false)
  }

  const updateBookingStatus = async (id: string, status: string) => {
    const supabase = createClient()
    await supabase.from('bookings').update({ status }).eq('id', id)
    loadBookings()
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">預約時段管理</h1>
          <p className="text-gray-500 mt-1">管理 VIP 學員實體課預約</p>
        </div>
        <Button onClick={() => setShowAddSlot(!showAddSlot)}>
          <Plus className="mr-2 h-4 w-4" /> 新增可用時段
        </Button>
      </div>

      {showAddSlot && (
        <Card>
          <CardContent className="p-5 space-y-4">
            <h3 className="font-semibold text-gray-900">新增可用時段</h3>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <Label>日期</Label>
                <Input type="date" className="mt-1" value={newDate} onChange={e => setNewDate(e.target.value)} />
              </div>
              <div>
                <Label>開始時間</Label>
                <Input type="time" className="mt-1" value={newStart} onChange={e => setNewStart(e.target.value)} />
              </div>
              <div>
                <Label>結束時間</Label>
                <Input type="time" className="mt-1" value={newEnd} onChange={e => setNewEnd(e.target.value)} />
              </div>
            </div>
            <div className="flex gap-3">
              <Button onClick={addAvailability} disabled={saving || !newDate}>
                {saving ? '儲存中...' : '儲存時段'}
              </Button>
              <Button variant="outline" onClick={() => setShowAddSlot(false)}>取消</Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Bookings list */}
      <Card>
        <CardHeader><CardTitle>預約記錄</CardTitle></CardHeader>
        <CardContent>
          {bookings.length === 0 ? (
            <div className="flex flex-col items-center py-12 text-center">
              <Calendar className="h-12 w-12 text-gray-300 mb-4" />
              <p className="text-gray-400">目前沒有預約</p>
            </div>
          ) : (
            <div className="space-y-3">
              {bookings.map((booking: any) => (
                <div key={booking.id} className="flex items-center gap-4 rounded-lg border border-gray-100 p-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="font-medium text-gray-900">{booking.user?.full_name}</p>
                      <Badge variant={
                        booking.status === 'confirmed' ? 'success' :
                        booking.status === 'completed' ? 'secondary' : 'destructive'
                      }>
                        {booking.status === 'confirmed' ? '已確認' : booking.status === 'completed' ? '已完成' : '已取消'}
                      </Badge>
                    </div>
                    <p className="text-sm text-gray-500">
                      {formatDate(booking.booking_date)} · {booking.start_time} - {booking.end_time}
                    </p>
                    <p className="text-xs text-gray-400">{booking.user?.email}</p>
                  </div>
                  <div className="flex gap-2">
                    {booking.status === 'confirmed' && (
                      <>
                        <Button size="sm" variant="outline" onClick={() => updateBookingStatus(booking.id, 'completed')}>
                          完成
                        </Button>
                        <Button size="sm" variant="ghost" className="text-red-500 hover:text-red-700"
                          onClick={() => updateBookingStatus(booking.id, 'canceled')}>
                          取消
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
