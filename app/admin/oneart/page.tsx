import Link from 'next/link'
import { getOneartSubmissions, ONEART_LABELS, ONEART_KIND_LABEL } from '@/app/lib/oneart'
import { getRentalOrders, getWorkStates, ORDER_STATUS, PAYMENT_LABEL, RENTAL_WORKS, yen } from '@/app/lib/oneart-rental'
import { toggleRentalWork } from '@/app/actions/oneart'

// ONEART SAPPORO：作品レンタルの注文・作品の成約済みの切り替え・サポーターのフォーム（2026-12-21）
export const dynamic = 'force-dynamic'

const BADGE: Record<string, string> = {
  pending: 'bg-amber-100 text-amber-800',
  paid: 'bg-sky-100 text-sky-800',
  contracted: 'bg-emerald-100 text-emerald-800',
  cancelled: 'bg-red-100 text-red-800',
}

export default async function OneartPage() {
  const [list, orders, states] = await Promise.all([getOneartSubmissions(), getRentalOrders(), getWorkStates()])
  return (
    <div className="space-y-14">
      <section className="space-y-4">
        <h1 className="text-xs uppercase tracking-widest text-on-surface-variant">ONEART — 作品レンタルの注文（{orders.length}件）</h1>
        {orders.length === 0 && <p className="text-xs text-on-surface-variant">まだ注文はありません。</p>}
        {orders.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead className="text-on-surface-variant text-left">
                <tr><th className="py-2 pr-4 font-normal">申し込み番号</th><th className="py-2 pr-4 font-normal">日時（UTC）</th><th className="py-2 pr-4 font-normal">お名前</th><th className="py-2 pr-4 font-normal">作品</th><th className="py-2 pr-4 font-normal">合計</th><th className="py-2 pr-4 font-normal">支払い</th><th className="py-2 font-normal">状態</th></tr>
              </thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o.id} className="border-t border-outline-variant">
                    <td className="py-2 pr-4"><Link href={`/admin/oneart/orders/${o.id}`} className="underline underline-offset-2">{o.order_no}</Link></td>
                    <td className="py-2 pr-4 whitespace-nowrap">{o.created_at}</td>
                    <td className="py-2 pr-4">{o.customer.company ? `${o.customer.company} ` : ''}{o.customer.name}</td>
                    <td className="py-2 pr-4">{o.items.map((i) => i.title).join('、')}</td>
                    <td className="py-2 pr-4 whitespace-nowrap">{yen(o.total)}</td>
                    <td className="py-2 pr-4 whitespace-nowrap">{PAYMENT_LABEL[o.payment] ?? o.payment}</td>
                    <td className="py-2"><span className={`px-2 py-0.5 rounded whitespace-nowrap ${BADGE[o.status] ?? ''}`}>{ORDER_STATUS[o.status] ?? o.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="space-y-4">
        <h2 className="text-xs uppercase tracking-widest text-on-surface-variant">ONEART — 作品（成約済みの切り替え）</h2>
        <ul className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {RENTAL_WORKS.map((w, i) => {
            const st = states[w.id]
            const rented = st?.state === 'rented'
            const by = rented ? (st.order_id === 'manual' ? '手で切り替え' : orders.find((o) => o.id === st.order_id)?.order_no ?? '') : ''
            return (
              <li key={w.id} className="border border-outline-variant rounded p-2 flex gap-3 items-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/oneart-test/assets/img/rental/${w.id}-s.webp`} alt="" className="w-16 h-16 object-contain bg-white rounded" />
                <div className="min-w-0 flex-1 space-y-1">
                  <p className="text-[10px] text-on-surface-variant">{String(i + 1).padStart(2, '0')}</p>
                  <p className="text-xs truncate">{w.title}</p>
                  <form action={toggleRentalWork} className="flex items-center gap-2">
                    <input type="hidden" name="work" value={w.id} />
                    <input type="hidden" name="to" value={rented ? 'available' : 'rented'} />
                    <span className={`text-[10px] px-1.5 py-0.5 rounded ${rented ? 'bg-emerald-100 text-emerald-800' : 'bg-surface-container text-on-surface-variant'}`}>{rented ? '成約済み' : '空き'}</span>
                    <button type="submit" className="text-[10px] underline underline-offset-2 text-on-surface-variant">{rented ? '空きに戻す' : '成約済みにする'}</button>
                  </form>
                  {by && <p className="text-[10px] text-on-surface-variant truncate">{by}</p>}
                </div>
              </li>
            )
          })}
        </ul>
      </section>

      <section className="space-y-6">
      <h2 className="text-xs uppercase tracking-widest text-on-surface-variant">ONEART — サポーターのフォーム（{list.length}件）</h2>
      {list.length === 0 && <p className="text-xs text-on-surface-variant">まだ届いていません。</p>}
      {list.map((s) => (
        <article key={s.id} className="border border-outline-variant rounded p-4 space-y-2">
          <p className="text-[11px] text-on-surface-variant">
            #{s.id}　{ONEART_KIND_LABEL[s.kind] ?? s.kind}　{s.created_at}（UTC）
          </p>
          <dl className="grid grid-cols-[8rem_1fr] gap-x-4 gap-y-1 text-xs">
            {Object.entries(ONEART_LABELS).filter(([k]) => s.data[k]).map(([k, label]) => (
              <div key={k} className="contents">
                <dt className="text-on-surface-variant">{label}</dt>
                <dd className="whitespace-pre-wrap break-words">{s.data[k]}</dd>
              </div>
            ))}
          </dl>
        </article>
      ))}
      </section>
    </div>
  )
}
