import { NextResponse } from 'next/server'
import { getUnavailableWorkIds, isCardEnabled, RENTAL_MONTHS, RENTAL_PRICE } from '@/app/lib/oneart-rental'

// 作品レンタルの今の状態：成約済みの作品・料金・カード払いが使えるか（2026-12-21）
export const dynamic = 'force-dynamic'

export async function GET() {
  const unavailable = await getUnavailableWorkIds()
  return NextResponse.json(
    { price: RENTAL_PRICE, months: RENTAL_MONTHS, card: isCardEnabled(), unavailable },
    { headers: { 'cache-control': 'no-store' } },
  )
}
