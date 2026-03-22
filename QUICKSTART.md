# Piano Academy 快速啟動指南

## 前置需求

- Node.js >= 20 (使用 `nvm use 20`)
- Supabase 帳號
- Stripe 帳號
- Cloudflare R2 儲存桶（或 AWS S3）
- Resend 帳號（Email 通知）

## 1. 環境設定

複製 `.env.local` 並填入你的真實金鑰：

```bash
cp .env.local.example .env.local
# 填入所有金鑰
```

## 2. 資料庫設定 (Supabase)

1. 前往 Supabase Dashboard → SQL Editor
2. 依序執行：
   - `supabase/migrations/001_initial_schema.sql`
   - `supabase/migrations/002_rls_policies.sql`
   - `supabase/migrations/003_seed_data.sql`

3. 在 Supabase Dashboard → Authentication → Providers 啟用 Google OAuth

## 3. Stripe 設定

1. 在 Stripe Dashboard 建立 6 個 Price（3 方案 × 月/年）
2. 填入 `.env.local` 中的 Price IDs
3. 設定 Webhook：
   - Endpoint: `https://yourdomain.com/api/webhooks/stripe`
   - Events: `checkout.session.completed`, `customer.subscription.updated`, `customer.subscription.deleted`, `invoice.payment_failed`

## 4. Cloudflare R2 設定

1. 建立 R2 Bucket（名稱：`piano-academy`）
2. 建立 API Token（S3 相容）
3. 設定 Public Access 或 CDN 域名
4. 填入 `.env.local`

## 5. 本地開發

```bash
# 使用 Node.js 20
source ~/.nvm/nvm.sh && nvm use 20

# 安裝依賴
npm install

# 啟動開發伺服器
npm run dev

# 開啟 http://localhost:3000
```

## 6. 部署到 Vercel

```bash
# 安裝 Vercel CLI
npm i -g vercel

# 部署
vercel --prod

# 在 Vercel 環境變數中設定所有 .env.local 的值
```

## 7. 設定第一個老師帳號

在 Supabase SQL Editor 執行：

```sql
UPDATE public.users SET role = 'teacher' WHERE email = 'your-teacher@email.com';
```

## 頁面結構

| 路徑 | 說明 |
|------|------|
| `/` | 首頁（行銷著陸頁）|
| `/pricing` | 定價頁 |
| `/about` | 關於頁 |
| `/login` | 登入 |
| `/register` | 註冊 |
| `/dashboard` | 學生儀表板 |
| `/courses` | 課程列表 |
| `/courses/[slug]` | 課程詳情 |
| `/courses/[slug]/[lessonId]` | 影片播放 |
| `/submissions` | 作業提交 |
| `/feedback` | 收到的反饋 |
| `/bookings` | 實體課預約（VIP）|
| `/badges` | 成就徽章 |
| `/admin` | 教師後台 |
| `/admin/submissions` | 批改作業 |
| `/admin/courses` | 課程管理 |
| `/admin/bookings` | 時段管理 |
| `/admin/analytics` | 數據分析 |
