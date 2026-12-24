import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getAnswers, getDiagnosis, getOtherRounds, getRound, jst } from '@/app/lib/shindan'
import { getItems, noLabel, STATUS_LABEL, TOTAL, valueToLines } from '@/app/lib/shindan-items'
import { issueShindanUrl, nextShindanRound, stopShindanUrl } from '@/app/actions/shindan'
import CopyButton from '../_components/CopyButton'
import '../shindan.css'

// 求人診断：こちらの診断と先方の回答を見くらべる（2026-12-24）
export const dynamic = 'force-dynamic'

const FILTERS = [['all', 'すべて'], ['changed', '変わった'], ['ok', '確認ずみ'], ['other', '未定・載せない'], ['none', '未回答']] as const
const SITE = 'https://graff-dx.dev'

export default async function ShindanDetail({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ f?: string }> }) {
  const [{ id }, { f }] = await Promise.all([params, searchParams])
  const round = await getRound(id)
  if (!round) notFound()
  const [diagnosis, answers, rounds] = await Promise.all([getDiagnosis(id), getAnswers(round), getOtherRounds(round.company_id)])
  const isLatest = rounds[0].id === id
  const rows = getItems(round.kind).map((item) => {
    const d = diagnosis[item.key] ?? { status: 'c' as const, now: '', add: '' }
    const a = answers[item.key]
    const live = a && !a.carried ? a : null
    const group = !live ? 'none' : live.state === 'answered' ? 'changed' : live.state === 'ok' ? 'ok' : 'other'
    const label = !live ? '未回答' : live.state === 'answered' ? (d.status === 'a' || item.key === 'pay' ? '直した' : '足した') : live.state === 'ok' ? '確認ずみ' : live.state === 'skip' ? '載せない' : '未定'
    return { item, d, a, live, group, label }
  })
  const cur = FILTERS.some(([k]) => k === f) ? f! : 'all'
  const show = rows.filter((r) => cur === 'all' || r.group === cur)

  return (
    <div className="sdn">
      <p className="sm"><Link className="ln" href="/admin/shindan">求人診断</Link></p>
      <div className="tp">
        <h1>{round.company}</h1>
        <div className="bs">
          <Link className="b" href={`/admin/shindan/${id}/edit`}>診断を直す</Link>
          {isLatest && round.token && <form action={nextShindanRound}><input type="hidden" name="id" value={id} /><button type="submit" className="b">次の回を作る</button></form>}
        </div>
      </div>
      <p className="sm">{round.round_no}回目　診断 {round.diagnosed_on}　最後の回答 {round.last_answer_at ? jst(round.last_answer_at) : 'まだありません'}</p>
      {round.sent_at && <p className="sm">{jst(round.sent_at)}に「この内容で送る」が押されました。{round.mail === 'sent' ? 'メールを送りました。' : 'メールは送れていません。'}</p>}
      {rounds.length > 1 && <p className="sm">ほかの回　{rounds.filter((r) => r.id !== id).map((r) => <Link className="ln" key={r.id} href={`/admin/shindan/${r.id}`}>{r.round_no}回目</Link>)}</p>}
      <div className="url">
        <code>{round.token ? `${SITE}/kakunin/${round.token}` : 'URLはまだ出していません'}</code>
        <div className="bs">
          {round.token && !round.stopped && <CopyButton text={`${SITE}/kakunin/${round.token}`} />}
          {round.token && !round.stopped && <form action={stopShindanUrl}><input type="hidden" name="id" value={id} /><button type="submit" className="b s">URLを止める</button></form>}
          {round.stopped && <span className="sm">止めています</span>}
          {isLatest && (!round.token || round.stopped) && <form action={issueShindanUrl}><input type="hidden" name="id" value={id} /><button type="submit" className="b s">{round.token ? 'もう一度使えるようにする' : 'URLを出す'}</button></form>}
        </div>
      </div>
      <nav className="fs" aria-label="しぼりこみ">
        {FILTERS.map(([k, t]) => <Link key={k} href={k === 'all' ? `/admin/shindan/${id}` : `/admin/shindan/${id}?f=${k}`} scroll={false} aria-current={cur === k ? 'true' : undefined}>{t} {k === 'all' ? TOTAL : rows.filter((r) => r.group === k).length}</Link>)}
      </nav>
      {show.length === 0 ? <p className="sm mt">当てはまる項目はありません。</p> : (
        <div className="bx detail" role="table" aria-label="診断と回答">
          <div className="row head" role="row">{['項目', 'こちらの診断', '先方の回答', '状態'].map((h) => <span role="columnheader" key={h}>{h}</span>)}</div>
          {show.map(({ item, d, a, live, label }) => {
            const lines = a ? valueToLines(item, a.value) : []
            return (
              <div className="row" role="row" key={item.key}>
                <span role="cell"><i className="sm">{noLabel(item.key)}</i><b className="co">{item.name}</b></span>
                <span role="cell"><em className={`k ${d.status}1`}>{STATUS_LABEL[d.status]}</em><span className="tx">{d.now || '書かれていません。'}</span></span>
                <span role="cell" className="an">{live?.state === 'ok' ? 'このままでよい' : lines.length > 0 ? <>{!live && <i className="sm">前回の回答</i>}{lines.map((l, i) => <span key={i} className={live?.state === 'answered' ? 'nw' : 'ol'}>{l}</span>)}</> : <i className="sm">{live ? '' : 'まだありません'}</i>}</span>
                <span role="cell" className="stt">{label}</span>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
