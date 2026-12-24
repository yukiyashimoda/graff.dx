import Link from 'next/link'
import { jst, listRounds } from '@/app/lib/shindan'
import { TOTAL } from '@/app/lib/shindan-items'
import './shindan.css'

// 求人診断：会社の一覧（2026-12-24）
export const dynamic = 'force-dynamic'

export default async function ShindanPage() {
  const list = await listRounds()
  return (
    <div className="sdn">
      <div className="tp"><h1>求人診断</h1><Link className="b p" href="/admin/shindan/new">会社を足す</Link></div>
      {list.length === 0 && <p className="sm mt">まだ会社がありません。</p>}
      {list.length > 0 && (
        <div className="bx list" role="table" aria-label="会社の一覧">
          <div className="row head" role="row">{['会社', '診断', '先方の回答', '最後の回答', 'URL'].map((h) => <span role="columnheader" key={h}>{h}</span>)}</div>
          {list.map((r) => (
            <Link className="row" role="row" href={`/admin/shindan/${r.id}`} key={r.id}>
              <span role="cell"><b className="co">{r.company}</b><i className="sm">{r.round_no}回目　{r.diagnosed_on}</i></span>
              <span role="cell" className="cnt"><b>書けている {r.count.a}</b><b>もう一歩 {r.count.b}</b><b>これから {r.count.c}</b></span>
              <span role="cell">{r.token ? <>{r.answered} / {TOTAL}<i className="br"><i style={{ width: `${(r.answered / TOTAL) * 100}%` }} /></i></> : <i className="sm">まだ渡していません</i>}</span>
              <span role="cell"><i className="lb">最後の回答　</i>{r.last_answer_at ? jst(r.last_answer_at) : 'まだありません'}{r.sent_at && <i className="sm">{jst(r.sent_at)}に送信</i>}</span>
              <span role="cell"><i className="lb">URL　</i>{!r.token ? 'まだです' : r.stopped ? '止めています' : '使えます'}</span>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
