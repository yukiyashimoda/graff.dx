import { NextResponse } from 'next/server'
import db from '@/app/lib/db'
import { initOneartSchema, ONEART_LABELS, ONEART_KIND_LABEL, ONEART_MAIL_FROM, ONEART_SITE_URL, type OneartKind } from '@/app/lib/oneart'

// ONEART SAPPORO のサポーターのフォームの受け口（2026-12-21）。/oneart-test/apply.html と consult.html から送る。

const PLANS = ['30万円', '10万円', '未定']
const TYPES = ['法人', '個人']
const PAYMENTS = ['カード払い', '請求書']

const REQUIRED: Record<OneartKind, string[]> = {
  apply: ['type', 'name', 'kana', 'email', 'phone', 'postal', 'address', 'plan', 'payment', 'agree'],
  consult: ['type', 'name', 'email', 'phone', 'message'],
}

const s = (v: unknown, max = 2000) => String(v ?? '').trim().slice(0, max)

export async function POST(req: Request) {
  let body: Record<string, unknown>
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ ok: false, error: '送信できませんでした。もう一度お試しください。' }, { status: 400 })
  }

  // 機械の投稿よけ（人には見えない欄）
  if (s(body.website)) return NextResponse.json({ ok: true })

  const kind = s(body.kind) as OneartKind
  if (kind !== 'apply' && kind !== 'consult') return NextResponse.json({ ok: false, error: '送信できませんでした。' }, { status: 400 })

  const data: Record<string, string> = {}
  for (const k of Object.keys(ONEART_LABELS)) {
    const v = s(body[k], k === 'message' ? 8000 : 300)
    if (v) data[k] = v
  }

  const errors: Record<string, string> = {}
  const CHOOSE = ['type', 'plan', 'payment']
  for (const k of REQUIRED[kind]) if (!data[k]) errors[k] = k === 'agree' ? '同意してください。' : CHOOSE.includes(k) ? '選んでください。' : '入力してください。'
  if (data.type && !TYPES.includes(data.type)) errors.type = '選んでください。'
  if (data.type === '法人' && !data.company) errors.company = '入力してください。'
  if (data.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) errors.email = 'メールアドレスの形が正しくありません。'
  if (data.phone && !/^[0-9０-９+\-ー－() ]{9,}$/.test(data.phone)) errors.phone = '電話番号の形が正しくありません。'
  if (data.plan && !PLANS.includes(data.plan)) errors.plan = '選んでください。'
  if (kind === 'apply' && data.plan === '未定') errors.plan = '選んでください。'
  if (data.payment && !PAYMENTS.includes(data.payment)) errors.payment = '選んでください。'
  if (Object.keys(errors).length) return NextResponse.json({ ok: false, errors }, { status: 422 })

  await initOneartSchema()
  await db.execute({ sql: 'INSERT INTO oneart_submissions (kind, data) VALUES (?, ?)', args: [kind, JSON.stringify(data)] })
  await notify(kind, data)
  return NextResponse.json({ ok: true })
}

async function notify(kind: OneartKind, data: Record<string, string>) {
  const key = process.env.RESEND_API_KEY
  const to = (process.env.ONEART_MAIL_TO ?? '').split(',').map((v) => v.trim()).filter(Boolean)
  if (!key || !to.length) return
  const at = new Date().toLocaleString('ja-JP', { timeZone: 'Asia/Tokyo' })
  const lines = Object.entries(ONEART_LABELS).filter(([k]) => data[k]).map(([k, label]) => `${label}：${data[k]}`)
  const text = [`受付：${at}`, '', ...lines, '', `一覧：${ONEART_SITE_URL}/admin/oneart`].join('\n')
  const who = (data.company || data.name || '').replace(/[\r\n]+/g, ' ').slice(0, 40)
  try {
    await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { authorization: `Bearer ${key}`, 'content-type': 'application/json' },
      body: JSON.stringify({
        from: ONEART_MAIL_FROM,
        to,
        subject: `【ONEART SAPPORO】サポーターの${ONEART_KIND_LABEL[kind]}（${who} 様）`,
        text,
        ...(data.email && /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(data.email) ? { reply_to: data.email } : {}),
      }),
    })
  } catch (e) {
    console.error('oneart_mail_failed', e)
  }
}
