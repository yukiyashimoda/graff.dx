import type { Metadata } from 'next'
import { getAnswers, getDiagnosis, getRoundByToken, jst } from '@/app/lib/shindan'
import KakuninForm from './KakuninForm'
import '../kakunin.css'

// 求人23項目の回答フォーム。会社ごとの URL を知っている人だけが開ける（2026-12-24）
export const dynamic = 'force-dynamic'
export const metadata: Metadata = {
  title: '求人の内容の確認',
  description: '求人の内容を確かめて、空いているところを埋めるページです。',
  robots: { index: false, follow: false },
  referrer: 'no-referrer',
}

export default async function KakuninPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params
  const round = await getRoundByToken(token)
  if (!round || round.stopped) {
    return (
      <div className="kk">
        <header className="hd"><b>求人の内容の確認</b></header>
        <main className="narrow stop">
          <h1>このURLは<br />使えなくなっています</h1>
          <p className="lead">新しいURLが届いているときは、<br />そちらを開いてください。<br />届いていないときは、株式会社クオンの<br />担当者へご連絡ください。</p>
        </main>
      </div>
    )
  }
  const [diagnosis, answers] = await Promise.all([getDiagnosis(round.id), getAnswers(round)])
  return (
    <KakuninForm
      token={token} company={round.company} kind={round.kind} diagnosedOn={round.diagnosed_on}
      diagnosis={diagnosis} initial={answers} sentAt={jst(round.sent_at)}
    />
  )
}
