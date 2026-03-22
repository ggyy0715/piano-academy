import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  return `${mins}:${secs.toString().padStart(2, '0')}`
}

export function formatDate(date: string | Date): string {
  return new Intl.DateTimeFormat('zh-TW', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(new Date(date))
}

export function getSubscriptionLabel(tier: string | null): string {
  switch (tier) {
    case 'explorer': return 'Explorer 方案'
    case 'guided': return 'Guided 方案'
    case 'vip': return 'VIP 方案'
    default: return '未訂閱'
  }
}

export function canAccessTier(userTier: string | null, requiredTier: string): boolean {
  const tiers = ['explorer', 'guided', 'vip']
  if (!userTier) return false
  return tiers.indexOf(userTier) >= tiers.indexOf(requiredTier)
}
