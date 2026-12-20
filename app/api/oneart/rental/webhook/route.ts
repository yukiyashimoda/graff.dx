import { NextResponse } from 'next/server'
import { timingSafeEqual } from 'node:crypto'
import db from '@/app/lib/db'
import { getRentalOrder, initRentalSchema, releaseWorks, sendOrderMails } from '@/app/lib/oneart-rental'

// Stripe からの知らせ（2026-12-21）。署名を STRIPE_WEBHOOK_SECRET で確かめる。
// 決済完了 → 入金確認。決済ページの期限切れ → 取り消して作品を空きに戻す。

async function verify(payload: string, header: string, secret: string) {
  const parts = Object.fromEntries(header.split(',').map((kv) => kv.split('=') as [string, string]))
  const t = parts.t
  const sigs = header.split(',').filter((kv) => kv.startsWith('v1=')).map((kv) => kv.slice(3))
  if (!t || !sigs.length) return false
  if (Math.abs(Date.now() / 1000 - Number(t)) > 300) return false
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  const mac = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(`${t}.${payload}`))
  const hex = Buffer.from(mac).toString('hex')
  return sigs.some((s) => s.length === hex.length && timingSafeEqual(Buffer.from(s), Buffer.from(hex)))
}

export async function POST(req: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET
  if (!secret) return NextResponse.json({ ok: false }, { status: 503 })
  const payload = await req.text()
  if (!(await verify(payload, req.headers.get('stripe-signature') ?? '', secret))) return NextResponse.json({ ok: false }, { status: 400 })

  const event = JSON.parse(payload)
  const session = event?.data?.object ?? {}
  const orderId = String(session?.metadata?.orderId ?? '')
  if (!orderId) return NextResponse.json({ ok: true })
  await initRentalSchema()

  if (event.type === 'checkout.session.completed' && session.payment_status === 'paid') {
    const r = await db.execute({
      sql: "UPDATE oneart_orders SET status = 'paid', paid_at = datetime('now'), updated_at = datetime('now') WHERE id = ? AND status = 'pending'",
      args: [orderId],
    })
    if (r.rowsAffected) {
      const order = await getRentalOrder(orderId)
      if (order) await sendOrderMails(order, 'paid')
    }
  }
  if (event.type === 'checkout.session.expired') {
    const r = await db.execute({
      sql: "UPDATE oneart_orders SET status = 'cancelled', admin_memo = 'カードの決済ページの期限切れ', updated_at = datetime('now') WHERE id = ? AND status = 'pending' AND paid_at = ''",
      args: [orderId],
    })
    if (r.rowsAffected) await releaseWorks(orderId)
  }
  return NextResponse.json({ ok: true })
}
