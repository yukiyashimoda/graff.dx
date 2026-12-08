'use server'

import db, { initSchema } from '@/app/lib/db'

export async function submitContact(_: unknown, formData: FormData) {
  await initSchema()

  const name = (formData.get('name') as string ?? '').trim()
  const email = (formData.get('email') as string ?? '').trim()
  const message = (formData.get('message') as string ?? '').trim()

  if (!name || !email || !message) return { error: '全ての項目を入力してください' }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: '正しいメールアドレスを入力してください' }

  await db.execute({
    sql: 'INSERT INTO contact_submissions (name, email, message) VALUES (?, ?, ?)',
    args: [name, email, message],
  })

  // 保存のあとでメールの知らせを送る。送れなくても保存は残っているので、画面の結果は変えない
  await notify(name, email, message)

  return { success: true }
}

const FROM = 'graff.dx お問い合わせ <no-reply@graff-dx.dev>'

// 問い合わせが届いたことを Resend でメールする。鍵は RESEND_API_KEY、宛先は CONTACT_MAIL_TO（カンマ区切り）
async function notify(name: string, email: string, message: string) {
  const key = process.env.RESEND_API_KEY
  const to = (process.env.CONTACT_MAIL_TO ?? '').split(',').map((v) => v.trim()).filter(Boolean)
  if (!key || !to.length) {
    console.error('contact_mail_not_configured')
    return
  }

  const one = (v: string, max: number) => v.replace(/[\r\n\t]+/g, ' ').slice(0, max)
  const at = new Date().toLocaleString('ja-JP', { timeZone: 'Asia/Tokyo' })
  const text = [
    `お名前：${one(name, 200)}`,
    `メール：${one(email, 200)}`,
    `受付：${at}`,
    '',
    message.slice(0, 20000),
    '',
    '管理画面：https://graff-dx.dev/admin/contact',
  ].join('\n')

  // 返信先は、形が確かなアドレスのときだけ付ける（付けられないときも知らせは送る）
  const replyOk = email.length <= 200 && /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(email)

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { authorization: `Bearer ${key}`, 'content-type': 'application/json' },
      body: JSON.stringify({
        from: FROM,
        to,
        subject: `【graff.dx】お問い合わせ（${one(name, 40)} 様）`,
        text,
        ...(replyOk ? { reply_to: email } : {}),
      }),
      signal: AbortSignal.timeout(8000),
    })
    if (!res.ok) console.error('contact_mail_failed', res.status, (await res.text()).slice(0, 300))
  } catch (e) {
    console.error('contact_mail_failed', e instanceof Error ? e.name : 'error')
  }
}
