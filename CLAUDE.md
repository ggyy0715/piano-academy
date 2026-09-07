# Piano Academy

Online piano learning platform built with Next.js 15 App Router, TypeScript (strict), Tailwind CSS v4, Supabase, Stripe, and Cloudflare R2.

## Dev Commands

```bash
npm install          # install dependencies
npm run dev          # dev server on :3000 (Turbopack)
npm run build        # production build
npm run lint         # ESLint
npx tsc --noEmit     # type check
```

## Architecture

Route groups under `app/`:
- `(marketing)/` — landing, pricing, about (public)
- `(auth)/` — login, register, OAuth callback
- `(student)/` — dashboard, courses, submissions, feedback, bookings, badges
- `(admin)/` — teacher/admin: submissions review, course management, bookings, analytics
- `api/` — checkout, webhooks/stripe, upload/presign, notifications

Shared:
- `components/ui/` — Radix UI primitives (button, card, input, etc.)
- `components/` — domain components (video-player, booking-calendar, etc.)
- `lib/supabase/server.ts` — server-side Supabase client
- `lib/supabase/client.ts` — client-side Supabase client
- `lib/stripe.ts`, `lib/r2.ts`, `lib/plans.ts`
- `types/index.ts` — all TypeScript domain types
- `supabase/migrations/` — 001 schema, 002 RLS, 003 seed

## Key Patterns

- Server components by default; use `'use client'` only when needed
- Supabase auth via `@supabase/ssr` (cookie-based for App Router)
- User roles: `student | teacher | admin`
- Subscription tiers: `explorer | guided | vip`
- Video uploads use presigned S3/R2 URLs via `/api/upload/presign`
- Email notifications via Resend (`/api/notifications`)
- Stripe subscriptions with webhook at `/api/webhooks/stripe`

## Environment

Requires `.env.local` with keys for: Supabase (URL + anon key + service role), Stripe (secret + webhook secret + price IDs), Cloudflare R2 (account ID, access key, secret, bucket), Resend (API key).

See `QUICKSTART.md` for full setup steps.
