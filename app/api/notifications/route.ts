import { NextRequest, NextResponse } from 'next/server'
import { createClient, createServiceClient } from '@/lib/supabase/server'
import { Resend } from 'resend'

const resend = new Resend(process.env.RESEND_API_KEY)

export async function POST(req: NextRequest) {
  const supabase = await createClient()
  const { data: { user: authUser } } = await supabase.auth.getUser()
  if (!authUser) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { type, submissionId } = await req.json()

  if (type === 'feedback_ready') {
    const serviceSupabase = await createServiceClient()

    const { data: submission } = await serviceSupabase
      .from('submissions')
      .select(`
        *,
        user:users(full_name, email),
        assignment:assignments(title, course:courses(title))
      `)
      .eq('id', submissionId)
      .single()

    if (!submission?.user?.email) {
      return NextResponse.json({ error: 'Submission not found' }, { status: 404 })
    }

    try {
      await resend.emails.send({
        from: 'Piano Academy <noreply@pianoacademy.com>',
        to: submission.user.email,
        subject: `你的練習影片已獲得老師反饋！`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <div style="background: #1A3C6E; padding: 32px; text-align: center;">
              <h1 style="color: white; margin: 0; font-size: 24px;">Piano Academy</h1>
            </div>
            <div style="padding: 32px;">
              <p>嗨，${submission.user.full_name}！</p>
              <p>你的練習影片「<strong>${submission.assignment?.title}</strong>」（${submission.assignment?.course?.title}）已經獲得老師的反饋了！</p>
              <p>快來查看老師給你的個人化指導吧 →</p>
              <div style="text-align: center; margin: 32px 0;">
                <a href="${process.env.NEXT_PUBLIC_APP_URL}/feedback"
                   style="background: #1A3C6E; color: white; padding: 12px 32px; border-radius: 8px; text-decoration: none; font-weight: bold;">
                  查看老師反饋
                </a>
              </div>
              <p style="color: #888; font-size: 14px;">繼續努力，你做得很好！</p>
            </div>
          </div>
        `,
      })
    } catch (err) {
      console.error('Email send failed:', err)
      // Don't fail the request if email fails
    }

    return NextResponse.json({ success: true })
  }

  return NextResponse.json({ error: 'Unknown notification type' }, { status: 400 })
}
