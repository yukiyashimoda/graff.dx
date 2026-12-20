import Link from 'next/link'
import { notFound } from 'next/navigation'
import { CUSTOMER_LABELS, getRentalOrder, ORDER_STATUS, PAYMENT_LABEL, yen } from '@/app/lib/oneart-rental'
import { updateRentalOrder } from '@/app/actions/oneart'

// ONEART の作品レンタルの注文の詳細（2026-12-21）
export const dynamic = 'force-dynamic'

const FIELD = 'w-full bg-surface-container border border-outline-variant rounded px-3 py-2 text-xs text-on-surface focus:outline-none focus:border-accent-neon'

export default async function RentalOrderPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string>> }) {
  const { id } = await params
  const q = await searchParams
  const o = await getRentalOrder(id)
  if (!o) notFound()
  const c = o.customer
  return (
    <div className="space-y-8 max-w-3xl">
      <p className="text-xs"><Link href="/admin/oneart" className="underline underline-offset-2 text-on-surface-variant">ONEART に戻る</Link></p>
      <h1 className="text-sm tracking-widest">{o.order_no}</h1>
      {q.saved && <p className="text-xs text-emerald-700">保存しました。</p>}
      {q.error === 'taken' && <p className="text-xs text-red-700">この注文の作品が、ほかの注文で成約済みになっています。キャンセルのままにしました。</p>}

      <section className="space-y-2">
        <h2 className="text-[10px] uppercase tracking-widest text-on-surface-variant">作品</h2>
        <ul className="space-y-2">
          {o.items.map((it) => (
            <li key={it.work_id} className="flex items-center gap-3 text-xs">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/oneart-test/assets/img/rental/${it.work_id}-s.webp`} alt="" className="w-14 h-14 object-contain bg-white rounded" />
              <span className="flex-1">{it.title}<span className="text-on-surface-variant">（{it.artist} × {it.child}）</span></span>
              <span className="whitespace-nowrap">{yen(it.price)}／{it.months}ヶ月</span>
            </li>
          ))}
        </ul>
        <p className="text-xs text-right">合計 {yen(o.total)}（税込）　{PAYMENT_LABEL[o.payment] ?? o.payment}{o.paid_at ? `　入金 ${o.paid_at}（UTC）` : ''}</p>
      </section>

      <section className="space-y-2">
        <h2 className="text-[10px] uppercase tracking-widest text-on-surface-variant">お客さま</h2>
        <dl className="grid grid-cols-[8rem_1fr] gap-x-4 gap-y-1 text-xs">
          {(Object.keys(CUSTOMER_LABELS) as (keyof typeof CUSTOMER_LABELS)[]).filter((k) => c[k]).map((k) => (
            <div key={k} className="contents">
              <dt className="text-on-surface-variant">{CUSTOMER_LABELS[k]}</dt>
              <dd className="whitespace-pre-wrap break-words">{c[k]}</dd>
            </div>
          ))}
          <dt className="text-on-surface-variant">受付</dt><dd>{o.created_at}（UTC）</dd>
        </dl>
      </section>

      <form action={updateRentalOrder} className="space-y-3">
        <input type="hidden" name="id" value={o.id} />
        <h2 className="text-[10px] uppercase tracking-widest text-on-surface-variant">状態とメモ</h2>
        <select name="status" defaultValue={o.status} className={FIELD}>
          {Object.entries(ORDER_STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        <p className="text-[10px] text-on-surface-variant">キャンセルにすると、この注文の作品は空きに戻ります。</p>
        <textarea name="memo" defaultValue={o.admin_memo} rows={4} className={FIELD} />
        <button type="submit" className="px-4 py-2 bg-accent-neon text-background text-[10px] tracking-widest font-bold rounded">保存</button>
      </form>
    </div>
  )
}
