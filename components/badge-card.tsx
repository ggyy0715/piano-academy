import type { UserBadge } from '@/types'
import { formatDate } from '@/lib/utils'
import { Trophy } from 'lucide-react'

interface BadgeCardProps {
  userBadge: UserBadge
  locked?: boolean
}

export function BadgeCard({ userBadge, locked = false }: BadgeCardProps) {
  const badge = userBadge.badge

  return (
    <div className={`flex flex-col items-center gap-2 rounded-xl border p-4 text-center transition-all ${
      locked ? 'border-gray-200 bg-gray-50 opacity-50' : 'border-yellow-200 bg-yellow-50 hover:shadow-md'
    }`}>
      <div className={`flex h-14 w-14 items-center justify-center rounded-full ${
        locked ? 'bg-gray-200' : 'bg-yellow-100'
      }`}>
        {badge?.icon_url ? (
          <img src={badge.icon_url} alt={badge.name} className="h-8 w-8" />
        ) : (
          <Trophy className={`h-7 w-7 ${locked ? 'text-gray-400' : 'text-yellow-500'}`} />
        )}
      </div>
      <div>
        <p className="text-sm font-semibold text-gray-900">{badge?.name ?? '未知徽章'}</p>
        {badge?.description && (
          <p className="text-xs text-gray-500 mt-0.5">{badge.description}</p>
        )}
        {!locked && userBadge.earned_at && (
          <p className="text-xs text-yellow-600 mt-1">{formatDate(userBadge.earned_at)}</p>
        )}
      </div>
    </div>
  )
}
