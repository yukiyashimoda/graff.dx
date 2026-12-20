import { NextResponse } from 'next/server'
import db from '@/app/lib/db'
import { initRentalSchema, releaseWorks } from '@/app/lib/oneart-rental'
import { ONEART_PAGES_PATH } from '@/app/lib/oneart'

// カードの決済ページで「戻る」を押したとき：まだ支払っていない注文を取り消して作品を空きに戻し、手続きの画面へ（2026-12-21）
export async function GET(req: Request) {
  const u = new URL(req.url)
  const id = u.searchParams.get('o') ?? ''
  const k = u.searchParams.get('k') ?? ''
  if (id && k) {
    await initRentalSchema()
    const r = await db.execute({
      sql: "UPDATE oneart_orders SET status = 'cancelled', admin_memo = 'カードの決済ページで戻った', updated_at = datetime('now') WHERE id = ? AND cancel_token = ? AND status = 'pending' AND payment = 'card' AND paid_at = ''",
      args: [id, k],
    })
    if (r.rowsAffected) await releaseWorks(id)
  }
  return NextResponse.redirect(new URL(`${ONEART_PAGES_PATH}/rental-checkout.html?canceled=1`, u.origin), 303)
}
