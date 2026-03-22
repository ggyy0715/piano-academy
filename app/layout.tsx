import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Piano Academy - 專業鋼琴線上學習平台',
  description: '結合影片課程與個人化教師反饋，讓每位學生都能獲得專屬的鋼琴學習體驗。',
  keywords: '鋼琴, 線上課程, 鋼琴教學, 音樂教育',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-TW">
      <body className="antialiased">{children}</body>
    </html>
  )
}
