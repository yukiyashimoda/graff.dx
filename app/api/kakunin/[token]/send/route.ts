import db from '@/app/lib/db'
import { getAnswers, getRoundByToken, jst } from '@/app/lib/shindan'
import { getItems, noLabel, STATE_LABEL, TOTAL, valueToLines } from '@/app/lib/shindan-items'

const FROM = '求人診断 <no-reply@graff-dx.dev>'

// 「この内容で送る」。送った時点の写しを残してから、担当者にメールする。
// 宛先は会社ごと（SHINDAN_MAIL_TO_BY_COMPANY、{"会社の番号":"a@x,b@y"} の JSON）。対応表に無い会社は SHINDAN_MAIL_TO（カンマ区切り）
export async function POST(_: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params
  const round = await getRoundByToken(token)
  if (!round || round.stopped) return Response.json({ error: 'stopped' }, { status: 404 })
  const answers = await getAnswers(round)
  const done = getItems(round.kind).filter((i) => answers[i.key] && !answers[i.key].carried)
  if (!done.length) return Response.json({ error: 'empty' }, { status: 400 })

  const snapshot = JSON.stringify(done.map((i) => [i.key, answers[i.key].state, answers[i.key].value]))
  const last = await db.execute({ sql: "SELECT snapshot, mail FROM shindan_sends WHERE round_id = ? ORDER BY id DESC LIMIT 1", args: [round.id] })
  // 二度押しなど、前と同じ内容ならメールは送り直さない
  if (last.rows[0] && String(last.rows[0].snapshot) === snapshot && String(last.rows[0].mail) === 'sent') return Response.json({ ok: true })
  const today = await db.execute({ sql: "SELECT COUNT(*) AS n FROM shindan_sends WHERE round_id = ? AND sent_at > datetime('now', '-1 day')", args: [round.id] })
  if (Number(today.rows[0].n) >= 30) return Response.json({ error: 'too_many' }, { status: 429 })

  const ins = await db.execute({ sql: 'INSERT INTO shindan_sends (round_id, snapshot) VALUES (?, ?) RETURNING id, sent_at', args: [round.id, snapshot] })
  const mail = await sendMail(round, answers, jst(String(ins.rows[0].sent_at)))
  await db.execute({ sql: 'UPDATE shindan_sends SET mail = ? WHERE id = ?', args: [mail, Number(ins.rows[0].id)] })
  return Response.json({ ok: true })
}

async function sendMail(round: NonNullable<Awaited<ReturnType<typeof getRoundByToken>>>, answers: Awaited<ReturnType<typeof getAnswers>>, at: string) {
  const key = process.env.RESEND_API_KEY
  const to = mailTo(round.company_id)
  if (!key || !to.length) { console.error('shindan_mail_not_configured'); return 'not_configured' }

  const items = getItems(round.kind)
  const fresh = items.filter((i) => answers[i.key] && !answers[i.key].carried)
  const written = fresh.filter((i) => answers[i.key].state === 'answered')
  const names = (s: string) => fresh.filter((i) => answers[i.key].state === s).map((i) => i.name).join('、')
  const rest = items.filter((i) => !fresh.includes(i)).map((i) => i.name).join('、')
  const name = round.company.replace(/[\r\n\t]+/g, ' ').slice(0, 60)
  const text = [
    `${name} 様から、求人診断の回答が届きました。`, '',
    `送信：${at}`, `回答：${fresh.length} / ${TOTAL}項目（${round.round_no}回目）`, `管理画面：https://graff-dx.dev/admin/shindan/${round.id}`, '',
    ...written.flatMap((i) => [`■ ${/^\d+$/.test(i.key) ? `${noLabel(i.key)} ` : ''}${i.name}`, ...valueToLines(i, answers[i.key].value), '']),
    ...(['ok', 'undecided', 'skip'] as const).flatMap((s) => (names(s) ? [`${s === 'ok' ? 'このままでよい' : STATE_LABEL[s]}：${names(s)}`] : [])),
    ...(rest ? [`まだ空いている項目：${rest}`] : []),
  ].join('\n')

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { authorization: `Bearer ${key}`, 'content-type': 'application/json' },
      body: JSON.stringify({ from: FROM, to, subject: `【求人診断】${name} 様から回答が届きました（${fresh.length}/${TOTAL}）`, text }),
      signal: AbortSignal.timeout(8000),
    })
    if (res.ok) return 'sent'
    console.error('shindan_mail_failed', res.status, (await res.text()).slice(0, 300))
  } catch (e) {
    console.error('shindan_mail_failed', e instanceof Error ? e.name : 'error')
  }
  return 'failed'
}

function mailTo(companyId: string) {
  let map: Record<string, unknown> = {}
  try { map = JSON.parse(process.env.SHINDAN_MAIL_TO_BY_COMPANY || '{}') } catch { console.error('shindan_mail_map_invalid') }
  const v = typeof map[companyId] === 'string' ? (map[companyId] as string) : (process.env.SHINDAN_MAIL_TO ?? '')
  return v.split(',').map((x) => x.trim()).filter(Boolean)
}
