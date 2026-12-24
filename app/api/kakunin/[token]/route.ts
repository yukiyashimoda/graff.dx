import { getRoundByToken, saveAnswer } from '@/app/lib/shindan'
import { cleanValue, getItems, type AnswerState } from '@/app/lib/shindan-items'

// 回答フォームの自動保存。1項目ずつ受け取る
export async function POST(req: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params
  const round = await getRoundByToken(token)
  if (!round || round.stopped) return Response.json({ error: 'stopped' }, { status: 404 })
  const raw = await req.text()
  if (raw.length > 30000) return Response.json({ error: 'too_large' }, { status: 413 })
  let body: { key?: unknown; state?: unknown; value?: unknown }
  try { body = JSON.parse(raw) ?? {} } catch { return Response.json({ error: 'bad_request' }, { status: 400 }) }

  const item = getItems(round.kind).find((i) => i.key === body.key)
  const states: unknown[] = ['answered', 'ok', 'undecided', 'skip', null]
  if (!item || !states.includes(body.state)) return Response.json({ error: 'bad_request' }, { status: 400 })
  const value = cleanValue(item, body.value)
  let state = body.state as AnswerState | null
  // 何も書かれていない「答えた」は、未回答に戻す
  if (state === 'answered' && !Object.keys(value).length) state = null
  await saveAnswer(round.id, item.key, state, value)
  return Response.json({ ok: true })
}
