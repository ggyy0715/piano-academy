import { createClient } from '@/lib/supabase/server'
import { BadgeCard } from '@/components/badge-card'
import { Card, CardContent } from '@/components/ui/card'
import { Trophy } from 'lucide-react'

export default async function BadgesPage() {
  const supabase = await createClient()
  const { data: { user: authUser } } = await supabase.auth.getUser()
  if (!authUser) return null

  const { data: userBadges } = await supabase
    .from('user_badges')
    .select('*, badge:badges(*)')
    .eq('user_id', authUser.id)
    .order('earned_at', { ascending: false })

  const { data: allBadges } = await supabase
    .from('badges')
    .select('*')
    .order('requirement_type')

  const earnedIds = new Set(userBadges?.map((ub: any) => ub.badge_id) ?? [])

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">成就徽章</h1>
        <p className="text-gray-500 mt-1">完成課程和作業以獲得專屬徽章</p>
      </div>

      {/* Earned badges */}
      {userBadges && userBadges.length > 0 && (
        <div>
          <h2 className="text-lg font-semibold text-gray-700 mb-4 flex items-center gap-2">
            <Trophy className="h-5 w-5 text-yellow-500" />
            已獲得的徽章 ({userBadges.length})
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {userBadges.map((ub: any) => (
              <BadgeCard key={ub.badge_id} userBadge={ub} />
            ))}
          </div>
        </div>
      )}

      {/* Locked badges */}
      {allBadges && allBadges.length > 0 && (
        <div>
          <h2 className="text-lg font-semibold text-gray-700 mb-4">待解鎖徽章</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {allBadges
              .filter((b: any) => !earnedIds.has(b.id))
              .map((badge: any) => (
                <BadgeCard
                  key={badge.id}
                  userBadge={{ user_id: authUser.id, badge_id: badge.id, earned_at: '', badge }}
                  locked
                />
              ))
            }
          </div>
        </div>
      )}

      {(!allBadges || allBadges.length === 0) && (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center py-16 text-center">
            <Trophy className="h-12 w-12 text-gray-300 mb-4" />
            <p className="text-gray-400">持續學習以獲得徽章！</p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
