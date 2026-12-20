import db from '@/app/lib/db'
import { ONEART_MAIL_FROM, ONEART_SITE_URL } from '@/app/lib/oneart'
import worksData from '@/public/oneart-test/data/rental-works.json'

// ONEART SAPPORO の作品レンタル（EC）2026-12-21。流れは WBY と同じ：カート → 手続き → 確定（カードは Stripe の決済ページ）。
// 金額と作品の空きは、必ずサーバーで確かめ直す。申し込みが入った作品は自動で成約済み（ほかの人は申し込めない）。
// カード払いは STRIPE_SECRET_KEY が入ったときだけ使える。知らせのメールは RESEND_API_KEY と ONEART_MAIL_TO が入ったときだけ送る。

export const RENTAL_PRICE = 66000 // 1点・税込
export const RENTAL_MONTHS = 12

export type RentalWork = { id: string; title: string; child: string; artist: string; link: string; w: number; h: number }
export const RENTAL_WORKS = worksData as RentalWork[]
export const workById = (id: string) => RENTAL_WORKS.find((w) => w.id === id)

// 注文の状態：注文受付（請求書・カード決済待ち）→ 入金確認 → 成約。キャンセルで作品は空きに戻る
export const ORDER_STATUS: Record<string, string> = {
  pending: '注文受付',
  paid: '入金確認',
  contracted: '成約',
  cancelled: 'キャンセル',
}
export const PAYMENT_LABEL: Record<string, string> = { card: 'カード払い', invoice: '請求書払い' }

export const isCardEnabled = () => Boolean(process.env.STRIPE_SECRET_KEY)

export type RentalCustomer = {
  type: string; company: string; name: string; kana: string; email: string; phone: string
  postal: string; prefecture: string; city: string; address1: string; address2: string
  start: string; note: string
}
export const CUSTOMER_LABELS: Record<keyof RentalCustomer, string> = {
  type: '区分', company: '会社名・団体名', name: 'お名前', kana: 'ふりがな', email: 'メール', phone: '電話',
  postal: '郵便番号', prefecture: '都道府県', city: '市区町村', address1: '番地', address2: '建物名・部屋番号',
  start: '開始の希望日', note: 'ご要望',
}

export type RentalOrder = {
  id: string; order_no: string; status: string; payment: string; customer: RentalCustomer
  total: number; admin_memo: string; paid_at: string; created_at: string; updated_at: string
  items: { work_id: string; title: string; artist: string; child: string; price: number; months: number }[]
}

export async function initRentalSchema() {
  await db.batch([
    `CREATE TABLE IF NOT EXISTS oneart_orders (
      id TEXT PRIMARY KEY,
      order_no TEXT UNIQUE NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending',
      payment TEXT NOT NULL DEFAULT 'invoice',
      customer TEXT NOT NULL DEFAULT '{}',
      total INTEGER NOT NULL DEFAULT 0,
      cancel_token TEXT NOT NULL DEFAULT '',
      stripe_session_id TEXT NOT NULL DEFAULT '',
      paid_at TEXT NOT NULL DEFAULT '',
      admin_memo TEXT NOT NULL DEFAULT '',
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    )`,
    `CREATE TABLE IF NOT EXISTS oneart_order_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id TEXT NOT NULL,
      work_id TEXT NOT NULL,
      title TEXT NOT NULL DEFAULT '',
      artist TEXT NOT NULL DEFAULT '',
      child TEXT NOT NULL DEFAULT '',
      price INTEGER NOT NULL DEFAULT 0,
      months INTEGER NOT NULL DEFAULT 12
    )`,
    `CREATE TABLE IF NOT EXISTS oneart_work_status (
      work_id TEXT PRIMARY KEY,
      state TEXT NOT NULL DEFAULT 'available',
      order_id TEXT NOT NULL DEFAULT '',
      updated_at TEXT DEFAULT (datetime('now'))
    )`,
  ], 'write')
}

/** 成約済み（申し込めない）作品の id */
export async function getUnavailableWorkIds(): Promise<string[]> {
  await initRentalSchema()
  const r = await db.execute("SELECT work_id FROM oneart_work_status WHERE state = 'rented'")
  return r.rows.map((row) => String(row.work_id))
}

export function newOrderNo(now = new Date()) {
  const jst = new Date(now.getTime() + 9 * 3600 * 1000)
  const ymd = jst.toISOString().slice(0, 10).replace(/-/g, '')
  return `ONEART-${ymd}-${crypto.randomUUID().replace(/-/g, '').slice(0, 4).toUpperCase()}`
}

/** 作品を押さえる。1点でもふさがっていれば何も押さえずに、ふさがっていた id を返す */
export async function claimWorks(orderId: string, ids: string[]): Promise<{ ok: true } | { ok: false; taken: string[] }> {
  const tx = await db.transaction('write')
  try {
    const taken: string[] = []
    for (const id of ids) {
      const r = await tx.execute({
        sql: `INSERT INTO oneart_work_status (work_id, state, order_id, updated_at) VALUES (?, 'rented', ?, datetime('now'))
              ON CONFLICT(work_id) DO UPDATE SET state = 'rented', order_id = excluded.order_id, updated_at = datetime('now')
              WHERE oneart_work_status.state != 'rented'`,
        args: [id, orderId],
      })
      if (!r.rowsAffected) taken.push(id)
    }
    if (taken.length) {
      await tx.rollback()
      return { ok: false, taken }
    }
    await tx.commit()
    return { ok: true }
  } catch (e) {
    try { await tx.rollback() } catch { /* 閉じ済み */ }
    throw e
  } finally {
    tx.close()
  }
}

/** この注文で押さえた作品を空きに戻す（ほかの注文や手で切り替えた作品には触れない） */
export async function releaseWorks(orderId: string) {
  await db.execute({
    sql: "UPDATE oneart_work_status SET state = 'available', order_id = '', updated_at = datetime('now') WHERE order_id = ?",
    args: [orderId],
  })
}

function parseOrder(row: Record<string, unknown>, items: RentalOrder['items']): RentalOrder {
  return {
    id: String(row.id), order_no: String(row.order_no), status: String(row.status), payment: String(row.payment),
    customer: JSON.parse(String(row.customer || '{}')), total: Number(row.total ?? 0), admin_memo: String(row.admin_memo ?? ''),
    paid_at: String(row.paid_at ?? ''), created_at: String(row.created_at ?? ''), updated_at: String(row.updated_at ?? ''), items,
  }
}

export async function getRentalOrders(): Promise<RentalOrder[]> {
  await initRentalSchema()
  const [o, i] = await Promise.all([
    db.execute('SELECT * FROM oneart_orders ORDER BY created_at DESC'),
    db.execute('SELECT * FROM oneart_order_items ORDER BY id ASC'),
  ])
  const byOrder = new Map<string, RentalOrder['items']>()
  for (const r of i.rows) {
    const k = String(r.order_id)
    if (!byOrder.has(k)) byOrder.set(k, [])
    byOrder.get(k)!.push({ work_id: String(r.work_id), title: String(r.title), artist: String(r.artist), child: String(r.child), price: Number(r.price), months: Number(r.months) })
  }
  return o.rows.map((r) => parseOrder(r as Record<string, unknown>, byOrder.get(String(r.id)) ?? []))
}

export async function getRentalOrder(id: string): Promise<RentalOrder | null> {
  await initRentalSchema()
  const o = await db.execute({ sql: 'SELECT * FROM oneart_orders WHERE id = ?', args: [id] })
  if (!o.rows[0]) return null
  const i = await db.execute({ sql: 'SELECT * FROM oneart_order_items WHERE order_id = ? ORDER BY id ASC', args: [id] })
  return parseOrder(o.rows[0] as Record<string, unknown>, i.rows.map((r) => ({ work_id: String(r.work_id), title: String(r.title), artist: String(r.artist), child: String(r.child), price: Number(r.price), months: Number(r.months) })))
}

export async function getWorkStates(): Promise<Record<string, { state: string; order_id: string }>> {
  await initRentalSchema()
  const r = await db.execute('SELECT work_id, state, order_id FROM oneart_work_status')
  const out: Record<string, { state: string; order_id: string }> = {}
  for (const row of r.rows) out[String(row.work_id)] = { state: String(row.state), order_id: String(row.order_id) }
  return out
}

export const yen = (n: number) => n.toLocaleString('ja-JP') + '円'

/** 注文の知らせ（お客さまと運営）。鍵がなければ送らない */
export async function sendOrderMails(order: RentalOrder, kind: 'received' | 'paid') {
  const key = process.env.RESEND_API_KEY
  if (!key) return
  const staff = (process.env.ONEART_MAIL_TO ?? '').split(',').map((v) => v.trim()).filter(Boolean)
  const c = order.customer
  const items = order.items.map((it) => `・${it.title}（${it.artist} × ${it.child}） ${yen(it.price)}／${it.months}ヶ月`).join('\n')
  const addr = `〒${c.postal} ${c.prefecture}${c.city}${c.address1}${c.address2 ? ' ' + c.address2 : ''}`
  const body = [
    `申し込み番号：${order.order_no}`,
    `支払い方法：${PAYMENT_LABEL[order.payment] ?? order.payment}`,
    '', '作品', items, '', `合計：${yen(order.total)}（税込）`, '',
    `お名前：${c.company ? c.company + ' ' : ''}${c.name} 様`, `設置先：${addr}`, c.start ? `開始の希望日：${c.start}` : '',
  ].filter((l) => l !== null).join('\n')
  const send = async (to: string[], subject: string, text: string, replyTo?: string) => {
    if (!to.length) return
    try {
      await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { authorization: `Bearer ${key}`, 'content-type': 'application/json' },
        body: JSON.stringify({ from: ONEART_MAIL_FROM, to, subject, text, ...(replyTo ? { reply_to: replyTo } : {}) }),
      })
    } catch (e) {
      console.error('oneart_rental_mail_failed', e)
    }
  }
  const okEmail = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(c.email)
  if (kind === 'received') {
    const next = order.payment === 'invoice' ? '内容を確認し、請求書と今後のご案内をお送りします。' : 'カードのお支払いが確認できしだい、ご案内をお送りします。'
    if (okEmail) await send([c.email], `【ONEART SAPPORO】作品レンタルのお申し込みを受け付けました（${order.order_no}）`, `${c.name} 様\n\n作品レンタルのお申し込みを受け付けました。${next}\n\n${body}\n`)
    await send(staff, `【ONEART SAPPORO】作品レンタルの注文（${order.order_no}）`, `${body}\n\n管理画面：${ONEART_SITE_URL}/admin/oneart/orders/${order.id}`, okEmail ? c.email : undefined)
  } else {
    if (okEmail) await send([c.email], `【ONEART SAPPORO】お支払いを確認しました（${order.order_no}）`, `${c.name} 様\n\nカードのお支払いを確認しました。設置の日程について、あらためてご連絡します。\n\n${body}\n`)
    await send(staff, `【ONEART SAPPORO】カードの入金確認（${order.order_no}）`, `${body}\n\n管理画面：${ONEART_SITE_URL}/admin/oneart/orders/${order.id}`)
  }
}

export const PREFECTURES = ['北海道', '青森県', '岩手県', '宮城県', '秋田県', '山形県', '福島県', '茨城県', '栃木県', '群馬県', '埼玉県', '千葉県', '東京都', '神奈川県', '新潟県', '富山県', '石川県', '福井県', '山梨県', '長野県', '岐阜県', '静岡県', '愛知県', '三重県', '滋賀県', '京都府', '大阪府', '兵庫県', '奈良県', '和歌山県', '鳥取県', '島根県', '岡山県', '広島県', '山口県', '徳島県', '香川県', '愛媛県', '高知県', '福岡県', '佐賀県', '長崎県', '熊本県', '大分県', '宮崎県', '鹿児島県', '沖縄県']
