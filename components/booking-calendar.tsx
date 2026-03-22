'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { ChevronLeft, ChevronRight, Clock } from 'lucide-react'
import { format, addMonths, subMonths, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isToday, isBefore, startOfDay } from 'date-fns'
import { zhTW } from 'date-fns/locale'

interface TimeSlot {
  start: string
  end: string
  available: boolean
}

interface AvailableDate {
  date: string
  slots: TimeSlot[]
}

interface BookingCalendarProps {
  availableDates: AvailableDate[]
  onBook: (date: string, slot: TimeSlot) => Promise<void>
}

export function BookingCalendar({ availableDates, onBook }: BookingCalendarProps) {
  const [currentMonth, setCurrentMonth] = useState(new Date())
  const [selectedDate, setSelectedDate] = useState<string | null>(null)
  const [selectedSlot, setSelectedSlot] = useState<TimeSlot | null>(null)
  const [booking, setBooking] = useState(false)

  const days = eachDayOfInterval({ start: startOfMonth(currentMonth), end: endOfMonth(currentMonth) })
  const availableMap = new Map(availableDates.map(d => [d.date, d]))

  const handleBook = async () => {
    if (!selectedDate || !selectedSlot) return
    setBooking(true)
    try {
      await onBook(selectedDate, selectedSlot)
      setSelectedDate(null)
      setSelectedSlot(null)
    } finally {
      setBooking(false)
    }
  }

  const selectedDateData = selectedDate ? availableMap.get(selectedDate) : null

  return (
    <div className="space-y-6">
      {/* Calendar header */}
      <div className="flex items-center justify-between">
        <button onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
          className="rounded-full p-1 hover:bg-gray-100">
          <ChevronLeft className="h-5 w-5" />
        </button>
        <h2 className="font-semibold text-gray-900">
          {format(currentMonth, 'yyyy年 M月', { locale: zhTW })}
        </h2>
        <button onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
          className="rounded-full p-1 hover:bg-gray-100">
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>

      {/* Day headers */}
      <div className="grid grid-cols-7 text-center text-xs text-gray-500 mb-2">
        {['日', '一', '二', '三', '四', '五', '六'].map(d => (
          <div key={d} className="py-1">{d}</div>
        ))}
      </div>

      {/* Days grid */}
      <div className="grid grid-cols-7 gap-1">
        {/* Empty cells before first day */}
        {Array.from({ length: days[0].getDay() }).map((_, i) => (
          <div key={`empty-${i}`} />
        ))}

        {days.map(day => {
          const dateStr = format(day, 'yyyy-MM-dd')
          const isAvailable = availableMap.has(dateStr)
          const isPast = isBefore(day, startOfDay(new Date()))
          const isSelected = selectedDate === dateStr

          return (
            <button
              key={dateStr}
              disabled={!isAvailable || isPast}
              onClick={() => { setSelectedDate(dateStr); setSelectedSlot(null) }}
              className={`aspect-square rounded-full text-sm font-medium transition-colors ${
                isSelected ? 'bg-[#1A3C6E] text-white' :
                isAvailable && !isPast ? 'bg-blue-50 text-[#1A3C6E] hover:bg-blue-100' :
                isPast ? 'text-gray-300 cursor-not-allowed' :
                'text-gray-400 cursor-not-allowed'
              } ${isToday(day) && !isSelected ? 'ring-2 ring-[#1A3C6E]' : ''}`}
            >
              {format(day, 'd')}
            </button>
          )
        })}
      </div>

      {/* Time slots */}
      {selectedDate && selectedDateData && (
        <div>
          <h3 className="font-medium text-gray-900 mb-3">
            {format(new Date(selectedDate + 'T00:00:00'), 'M月d日', { locale: zhTW })} 可用時段
          </h3>
          <div className="grid grid-cols-2 gap-2">
            {selectedDateData.slots.map(slot => (
              <button
                key={slot.start}
                disabled={!slot.available}
                onClick={() => setSelectedSlot(slot)}
                className={`flex items-center gap-2 rounded-lg border px-4 py-3 text-sm transition-colors ${
                  selectedSlot?.start === slot.start
                    ? 'border-[#1A3C6E] bg-[#EEF2FF] text-[#1A3C6E]'
                    : slot.available
                    ? 'border-gray-200 hover:border-[#1A3C6E] text-gray-700'
                    : 'border-gray-100 text-gray-300 cursor-not-allowed'
                }`}
              >
                <Clock className="h-4 w-4" />
                {slot.start} - {slot.end}
              </button>
            ))}
          </div>
        </div>
      )}

      {selectedSlot && (
        <Button onClick={handleBook} disabled={booking} className="w-full">
          {booking ? '預約中...' : `確認預約 ${selectedSlot.start} - ${selectedSlot.end}`}
        </Button>
      )}
    </div>
  )
}
