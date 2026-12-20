import { NextResponse } from 'next/server'
import db from '@/app/lib/db'
import {
  claimWorks, getRentalOrder, initRentalSchema, isCardEnabled, newOrderNo, PREFECTURES, releaseWorks,
  RENTAL_MONTHS, RENTAL_PRICE, sendOrderMails, workById, type RentalCustomer,
} from '@/app/lib/oneart-rental'
import { ONEART_PAGES_PATH } from '@/app/lib/oneart'

// 作品レンタルの注文を確定する（2026-12-21）。WBY の placeOrder と同じく、金額と空きはサーバーで計算し直す。
// カード払い：注文を「注文受付」で作り、作品を押さえてから Stripe の決済ページへ。請求書払い：そのまま受付完了。

const s = (v: unknown, max = 300) => String(v ?? '').trim().slice(0, max)

function origin(req: Request) {
  if (process.env.ONEART_SITE_URL) return process.env.ONEART_SITE_URL.replace(/\/$/, '')
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, '')
  const h = req.headers
  const host = h.get('x-forwarded-host') ?? h.get('host') ?? 'localhost:3000'
  const proto = h.get('x-forwarded-proto') ?? (host.startsWith('localhost') ? 'http' : 'https')
  return `${proto}://${host}`
}

export async function POST(req: Request) {
  let body: Record<string, unknown>
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ ok: false, error: '送信できませんでした。もう一度お試しください。' }, { status: 400 })
  }
  if (s(body.website)) return NextResponse.json({ ok: false, error: '送信できませんでした。' }, { status: 400 })

  // カートの中身（作品の id）。同じ作品は1点だけ
  const raw = Array.isArray(body.items) ? body.items : []
  const ids = [...new Set(raw.map((v) => s(v, 20)))].filter((id) => workById(id))
  const errors: Record<string, string> = {}
  if (!ids.length) errors.items = 'カートに作品がありません。'

  const c: RentalCustomer = {
    type: s(body.type), company: s(body.company), name: s(body.name), kana: s(body.kana), email: s(body.email), phone: s(body.phone),
    postal: s(body.postal), prefecture: s(body.prefecture), city: s(body.city), address1: s(body.address1), address2: s(body.address2),
    start: s(body.start, 10), note: s(body.note, 4000),
  }
  const payment = s(body.payment)
  const required: (keyof RentalCustomer)[] = ['type', 'name', 'kana', 'email', 'phone', 'postal', 'prefecture', 'city', 'address1']
  for (const k of required) if (!c[k]) errors[k] = k === 'type' || k === 'prefecture' ? '選んでください。' : '入力してください。'
  if (c.type && !['法人', '個人'].includes(c.type)) errors.type = '選んでください。'
  if (c.type === '法人' && !c.company) errors.company = '入力してください。'
  if (c.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.email)) errors.email = 'メールアドレスの形が正しくありません。'
  if (c.phone && !/^[0-9０-９+\-ー－() ]{9,}$/.test(c.phone)) errors.phone = '電話番号の形が正しくありません。'
  if (c.postal && !/^[0-9０-９]{3}[-ー－]?[0-9０-９]{4}$/.test(c.postal)) errors.postal = '郵便番号の形が正しくありません。'
  if (c.prefecture && !PREFECTURES.includes(c.prefecture)) errors.prefecture = '選んでください。'
  if (c.start) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(c.start)) errors.start = '日付の形が正しくありません。'
    else if (c.start < new Date(Date.now() + 9 * 3600 * 1000).toISOString().slice(0, 10)) errors.start = '今日より後の日を選んでください。'
  }
  if (payment !== 'invoice' && !(payment === 'card' && isCardEnabled())) errors.payment = '選んでください。'
  if (!s(body.agree)) errors.agree = '同意してください。'
  if (Object.keys(errors).length) return NextResponse.json({ ok: false, errors }, { status: 422 })

  await initRentalSchema()
  const orderId = crypto.randomUUID()
  const orderNo = newOrderNo()
  const cancelToken = crypto.randomUUID().replace(/-/g, '')
  const total = RENTAL_PRICE * ids.length

  // 先に作品を押さえる（同時の申し込みで二重にならないように）
  const claim = await claimWorks(orderId, ids)
  if (!claim.ok) {
    return NextResponse.json({ ok: false, taken: claim.taken, errors: { items: '成約済みになった作品があります。カートから削除してください。' } }, { status: 409 })
  }

  try {
    await db.batch([
      {
        sql: 'INSERT INTO oneart_orders (id, order_no, status, payment, customer, total, cancel_token) VALUES (?, ?, ?, ?, ?, ?, ?)',
        args: [orderId, orderNo, 'pending', payment, JSON.stringify(c), total, cancelToken],
      },
      ...ids.map((id) => {
        const w = workById(id)!
        return { sql: 'INSERT INTO oneart_order_items (order_id, work_id, title, artist, child, price, months) VALUES (?, ?, ?, ?, ?, ?, ?)', args: [orderId, id, w.title, w.artist, w.child, RENTAL_PRICE, RENTAL_MONTHS] }
      }),
    ], 'write')
  } catch (e) {
    console.error('oneart_order_insert_failed', e)
    await releaseWorks(orderId)
    return NextResponse.json({ ok: false, error: 'お申し込みを保存できませんでした。時間をおいてもう一度お試しください。' }, { status: 500 })
  }

  const base = origin(req)
  const done = `${base}${ONEART_PAGES_PATH}/rental-complete.html?no=${encodeURIComponent(orderNo)}&pay=${payment}`

  if (payment === 'card') {
    // Stripe の決済ページ（30分で切れる。切れたら webhook で作品を空きに戻す）
    const p = new URLSearchParams()
    p.set('mode', 'payment')
    ids.forEach((id, i) => {
      const w = workById(id)!
      p.set(`line_items[${i}][price_data][currency]`, 'jpy')
      p.set(`line_items[${i}][price_data][product_data][name]`, `作品レンタル「${w.title}」${RENTAL_MONTHS}ヶ月`)
      p.set(`line_items[${i}][price_data][unit_amount]`, String(RENTAL_PRICE))
      p.set(`line_items[${i}][quantity]`, '1')
    })
    if (c.email) p.set('customer_email', c.email)
    p.set('success_url', done)
    p.set('cancel_url', `${base}/api/oneart/rental/cancel?o=${orderId}&k=${cancelToken}`)
    p.set('expires_at', String(Math.floor(Date.now() / 1000) + 31 * 60))
    p.set('metadata[orderId]', orderId)
    p.set('metadata[orderNo]', orderNo)
    try {
      const r = await fetch('https://api.stripe.com/v1/checkout/sessions', {
        method: 'POST',
        headers: { authorization: `Bearer ${process.env.STRIPE_SECRET_KEY}`, 'content-type': 'application/x-www-form-urlencoded' },
        body: p.toString(),
      })
      const session = await r.json()
      if (!r.ok || !session.url) throw new Error(session?.error?.message ?? 'no_url')
      await db.execute({ sql: 'UPDATE oneart_orders SET stripe_session_id = ? WHERE id = ?', args: [String(session.id), orderId] })
      return NextResponse.json({ ok: true, orderNo, redirect: session.url })
    } catch (e) {
      console.error('oneart_stripe_failed', e)
      await db.execute({ sql: "UPDATE oneart_orders SET status = 'cancelled', admin_memo = '決済ページを作れずに取り消し', updated_at = datetime('now') WHERE id = ?", args: [orderId] })
      await releaseWorks(orderId)
      return NextResponse.json({ ok: false, error: 'カードの決済を始められませんでした。時間をおいてもう一度お試しください。' }, { status: 502 })
    }
  }

  const order = await getRentalOrder(orderId)
  if (order) await sendOrderMails(order, 'received')
  return NextResponse.json({ ok: true, orderNo, redirect: done })
}
