'use server'

import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import db from '@/app/lib/db'
import { verifySessionToken, SESSION_COOKIE } from '@/app/lib/session'
import { claimWorks, initRentalSchema, ORDER_STATUS, releaseWorks, workById } from '@/app/lib/oneart-rental'

// ONEART の作品レンタルの管理（2026-12-21）：注文の状態とメモ、作品の成約済みの切り替え

async function requireAdmin() {
  const jar = await cookies()
  const token = jar.get(SESSION_COOKIE)?.value
  if (!token || !(await verifySessionToken(token))) redirect('/admin/login')
}

/** 注文の状態とメモを変える。キャンセルにすると作品を空きに戻し、ほかの状態に戻すと作品を押さえ直す */
export async function updateRentalOrder(formData: FormData) {
  await requireAdmin()
  await initRentalSchema()
  const id = String(formData.get('id') ?? '')
  const status = String(formData.get('status') ?? '')
  const memo = String(formData.get('memo') ?? '').slice(0, 4000)
  if (!id || !ORDER_STATUS[status]) return
  const cur = await db.execute({ sql: 'SELECT status FROM oneart_orders WHERE id = ?', args: [id] })
  if (!cur.rows[0]) return
  const before = String(cur.rows[0].status)
  if (status !== 'cancelled' && before === 'cancelled') {
    const items = await db.execute({ sql: 'SELECT work_id FROM oneart_order_items WHERE order_id = ?', args: [id] })
    const claim = await claimWorks(id, items.rows.map((r) => String(r.work_id)))
    if (!claim.ok) redirect(`/admin/oneart/orders/${id}?error=taken`)
  }
  await db.execute({
    sql: "UPDATE oneart_orders SET status = ?, admin_memo = ?, paid_at = CASE WHEN ? IN ('paid','contracted') AND paid_at = '' THEN datetime('now') ELSE paid_at END, updated_at = datetime('now') WHERE id = ?",
    args: [status, memo, status, id],
  })
  if (status === 'cancelled' && before !== 'cancelled') await releaseWorks(id)
  revalidatePath('/admin/oneart')
  revalidatePath(`/admin/oneart/orders/${id}`)
  redirect(`/admin/oneart/orders/${id}?saved=1`)
}

/** 作品の成約済みを手で切り替える */
export async function toggleRentalWork(formData: FormData) {
  await requireAdmin()
  await initRentalSchema()
  const workId = String(formData.get('work') ?? '')
  const to = String(formData.get('to') ?? '')
  if (!workById(workId) || !['rented', 'available'].includes(to)) return
  await db.execute({
    sql: `INSERT INTO oneart_work_status (work_id, state, order_id, updated_at) VALUES (?, ?, ?, datetime('now'))
          ON CONFLICT(work_id) DO UPDATE SET state = excluded.state, order_id = excluded.order_id, updated_at = datetime('now')`,
    args: [workId, to, to === 'rented' ? 'manual' : ''],
  })
  revalidatePath('/admin/oneart')
}
