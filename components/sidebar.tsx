'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import {
  LayoutDashboard, BookOpen, Upload, MessageSquare, Calendar, Trophy,
  Shield, List, BarChart3, Settings
} from 'lucide-react'

const studentLinks = [
  { href: '/dashboard', label: '儀表板', icon: LayoutDashboard },
  { href: '/courses', label: '課程', icon: BookOpen },
  { href: '/submissions', label: '我的作業', icon: Upload },
  { href: '/feedback', label: '我的反饋', icon: MessageSquare },
  { href: '/bookings', label: '實體課預約', icon: Calendar },
  { href: '/badges', label: '成就徽章', icon: Trophy },
]

const adminLinks = [
  { href: '/admin', label: '後台總覽', icon: Shield },
  { href: '/admin/submissions', label: '待批改作業', icon: List },
  { href: '/admin/courses', label: '課程管理', icon: BookOpen },
  { href: '/admin/bookings', label: '時段管理', icon: Calendar },
  { href: '/admin/analytics', label: '數據分析', icon: BarChart3 },
]

interface SidebarProps {
  type?: 'student' | 'admin'
}

export function Sidebar({ type = 'student' }: SidebarProps) {
  const pathname = usePathname()
  const links = type === 'admin' ? adminLinks : studentLinks

  return (
    <aside className="w-60 shrink-0 border-r border-gray-200 bg-white min-h-screen">
      <nav className="p-4 space-y-1">
        {links.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || (href !== '/dashboard' && href !== '/admin' && pathname.startsWith(href))
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                active
                  ? 'bg-[#EEF2FF] text-[#1A3C6E]'
                  : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {label}
            </Link>
          )
        })}
      </nav>
    </aside>
  )
}
