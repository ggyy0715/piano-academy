import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { BookingCalendar } from '@/components/booking-calendar'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Calendar, Clock, Lock } from 'lucide-react'
import { formatDate } from '@/lib/utils'
import Link from 'next/link'

export default async function BookingsPage() {
  const supabase = await createClient()
  const { data: { user: authUser } } = await supabase.auth.getUser()
  if (!authUser) redirect('/login')

  const { data: user } = await supabase.from('users').select('*').eq('id', authUser.id).single()

  // Only VIP can book
  if (user?.subscription_tier !== 'vip') {
    return (
      <div className="max-w-2xl mx-auto">
        <Card className="border-2 border-dashed">
          <CardContent className="flex flex-col items-center py-16 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gray-100 mb-6">
              <Lock className="h-8 w-8 text-gray-400" />
            </div>
            <h2 className="text-xl font-bold text-gray-900 mb-3">實體課預約 — VIP 專屬</h2>
            <p className="text-gray-500 mb-6 max-w-md">
              VIP 方案學員每月可享有 1 次台北實體課預約，與老師面對面學習，獲得最深度的個人化指導。
            </p>
            <Link href="/pricing">
              <Button size="lg">升級 VIP 方案</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    )
  }

  // Load available dates from teacher settings
  const { data: availableDates } = await supabase
    .from('booking_availability')
    .select('*')
    .gte('date', new Date().toISOString().split('T')[0])
    .order('date')

  // Load user's bookings
  const { data: myBookings } = await supabase
    .from('bookings')
    .select('*')
    .eq('user_id', authUser.id)
    .order('booking_date', { ascending: false })

  const formattedAvailableDates = (availableDates ?? []).map((d: any) => ({
    date: d.date,
    slots: d.slots ?? [],
  }))

  async function handleBook(date: string, slot: { start: string; end: string }) {
    'use server'
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    await supabase.from('bookings').insert({
      user_id: user.id,
      booking_date: date,
      start_time: slot.start,
      end_time: slot.end,
      status: 'confirmed',
    })
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">實體課預約</h1>
        <p className="text-gray-500 mt-1">VIP 方案 · 每月 1 次 · 台北</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Calendar */}
        <Card>
          <CardHeader>
            <CardTitle>選擇時段</CardTitle>
          </CardHeader>
          <CardContent>
            <BookingCalendar
              availableDates={formattedAvailableDates}
              onBook={handleBook}
            />
          </CardContent>
        </Card>

        {/* My bookings */}
        <div className="space-y-4">
          <h2 className="text-lg font-semibold text-gray-900">我的預約記錄</h2>
          {myBookings && myBookings.length > 0 ? (
            myBookings.map((booking: any) => (
              <Card key={booking.id}>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <Calendar className="h-4 w-4 text-[#1A3C6E]" />
                        <span className="font-medium text-gray-900">{formatDate(booking.booking_date)}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-gray-500">
                        <Clock className="h-3 w-3" />
                        <span>{booking.start_time} - {booking.end_time}</span>
                      </div>
                    </div>
                    <Badge variant={
                      booking.status === 'confirmed' ? 'success' :
                      booking.status === 'completed' ? 'secondary' : 'destructive'
                    }>
                      {booking.status === 'confirmed' ? '已確認' :
                       booking.status === 'completed' ? '已完成' : '已取消'}
                    </Badge>
                  </div>
                  {booking.notes && (
                    <p className="text-sm text-gray-500 mt-2">{booking.notes}</p>
                  )}
                </CardContent>
              </Card>
            ))
          ) : (
            <Card className="border-dashed">
              <CardContent className="py-10 text-center text-gray-400">
                <Calendar className="h-8 w-8 mx-auto mb-2" />
                <p className="text-sm">尚無預約記錄</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
