import { randomBytes, randomUUID } from 'node:crypto'
import db from '@/app/lib/db'
import { cleanValue, getItems, ITEM_KEYS, type AnswerState, type Kind, type Status, type Value } from '@/app/lib/shindan-items'

// 求人診断：会社ごとの23項目の回答フォーム（2026-12-24）
// 設計は保管庫の「求人票23項目.md」。こちらの診断（items）と先方の回答（answers）は別の表に置く

export type Round = {
  id: string; company_id: string; company: string; kind: Kind; round_no: number
  diagnosed_on: string; source: string; token: string | null; stopped: boolean
  last_answer_at: string | null; sent_at: string | null; mail: string | null
}
export type Diagnosis = Record<string, { status: Status; now: string; add: string }>
export type Answer = { state: AnswerState; value: Value; carried: boolean; updated_at: string }
export type Answers = Record<string, Answer>

let ready: Promise<unknown> | null = null
export function initShindanSchema() {
  ready ??= db.batch([
    `CREATE TABLE IF NOT EXISTS shindan_companies (
      id TEXT PRIMARY KEY, name TEXT NOT NULL, kind TEXT NOT NULL DEFAULT 'general', created_at TEXT NOT NULL DEFAULT (datetime('now'))
    )`,
    `CREATE TABLE IF NOT EXISTS shindan_rounds (
      id TEXT PRIMARY KEY, company_id TEXT NOT NULL REFERENCES shindan_companies(id), round_no INTEGER NOT NULL,
      diagnosed_on TEXT NOT NULL DEFAULT '', source TEXT NOT NULL DEFAULT '',
      token TEXT UNIQUE, stopped_at TEXT, created_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE (company_id, round_no)
    )`,
    `CREATE TABLE IF NOT EXISTS shindan_items (
      round_id TEXT NOT NULL REFERENCES shindan_rounds(id), item_key TEXT NOT NULL, status TEXT NOT NULL,
      now_text TEXT NOT NULL DEFAULT '', add_text TEXT NOT NULL DEFAULT '', PRIMARY KEY (round_id, item_key)
    )`,
    `CREATE TABLE IF NOT EXISTS shindan_answers (
      round_id TEXT NOT NULL REFERENCES shindan_rounds(id), item_key TEXT NOT NULL, state TEXT NOT NULL,
      value TEXT NOT NULL DEFAULT '{}', carried INTEGER NOT NULL DEFAULT 0, updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      PRIMARY KEY (round_id, item_key)
    )`,
    `CREATE TABLE IF NOT EXISTS shindan_sends (
      id INTEGER PRIMARY KEY AUTOINCREMENT, round_id TEXT NOT NULL REFERENCES shindan_rounds(id),
      snapshot TEXT NOT NULL, mail TEXT NOT NULL DEFAULT 'pending', sent_at TEXT NOT NULL DEFAULT (datetime('now'))
    )`,
  ], 'write').catch((e) => { ready = null; throw e })
  return ready
}

const ROUND_SQL = `SELECT r.*, c.name AS company, c.kind AS kind,
  (SELECT MAX(updated_at) FROM shindan_answers a WHERE a.round_id = r.id AND a.carried = 0) AS last_answer_at,
  (SELECT sent_at FROM shindan_sends s WHERE s.round_id = r.id ORDER BY s.id DESC LIMIT 1) AS sent_at,
  (SELECT mail FROM shindan_sends s WHERE s.round_id = r.id ORDER BY s.id DESC LIMIT 1) AS mail
  FROM shindan_rounds r JOIN shindan_companies c ON c.id = r.company_id`

const str = (v: unknown) => (v === null || v === undefined ? null : String(v))
function toRound(r: Record<string, unknown>): Round {
  return {
    id: String(r.id), company_id: String(r.company_id), company: String(r.company), kind: r.kind === 'night' ? 'night' : 'general',
    round_no: Number(r.round_no), diagnosed_on: String(r.diagnosed_on ?? ''), source: String(r.source ?? ''),
    token: str(r.token), stopped: r.stopped_at !== null && r.stopped_at !== undefined,
    last_answer_at: str(r.last_answer_at), sent_at: str(r.sent_at), mail: str(r.mail),
  }
}

/** 会社ごとに、いちばん新しい回だけを返す */
export async function listRounds() {
  await initShindanSchema()
  const [r, it, an] = await Promise.all([
    db.execute(`${ROUND_SQL} WHERE r.round_no = (SELECT MAX(round_no) FROM shindan_rounds x WHERE x.company_id = r.company_id) ORDER BY r.created_at DESC`),
    db.execute('SELECT round_id, status, COUNT(*) AS n FROM shindan_items GROUP BY round_id, status'),
    db.execute('SELECT round_id, COUNT(*) AS n FROM shindan_answers WHERE carried = 0 GROUP BY round_id'),
  ])
  return r.rows.map((row) => {
    const round = toRound(row as Record<string, unknown>)
    const count = (s: Status) => Number(it.rows.find((x) => x.round_id === round.id && x.status === s)?.n ?? 0)
    return { ...round, count: { a: count('a'), b: count('b'), c: count('c') }, answered: Number(an.rows.find((x) => x.round_id === round.id)?.n ?? 0) }
  })
}

export async function getRound(id: string): Promise<Round | null> {
  await initShindanSchema()
  const r = await db.execute({ sql: `${ROUND_SQL} WHERE r.id = ?`, args: [id] })
  return r.rows[0] ? toRound(r.rows[0] as Record<string, unknown>) : null
}

export async function getRoundByToken(token: string): Promise<Round | null> {
  if (!/^[A-Za-z0-9_-]{43}$/.test(token)) return null
  await initShindanSchema()
  const r = await db.execute({ sql: `${ROUND_SQL} WHERE r.token = ?`, args: [token] })
  return r.rows[0] ? toRound(r.rows[0] as Record<string, unknown>) : null
}

export async function getOtherRounds(companyId: string) {
  const r = await db.execute({ sql: 'SELECT id, round_no FROM shindan_rounds WHERE company_id = ? ORDER BY round_no DESC', args: [companyId] })
  return r.rows.map((x) => ({ id: String(x.id), round_no: Number(x.round_no) }))
}

export async function getDiagnosis(roundId: string): Promise<Diagnosis> {
  const r = await db.execute({ sql: 'SELECT * FROM shindan_items WHERE round_id = ?', args: [roundId] })
  const out: Diagnosis = {}
  for (const x of r.rows) out[String(x.item_key)] = { status: String(x.status) as Status, now: String(x.now_text), add: String(x.add_text) }
  return out
}

export async function getAnswers(round: Round): Promise<Answers> {
  const r = await db.execute({ sql: 'SELECT * FROM shindan_answers WHERE round_id = ?', args: [round.id] })
  const items = getItems(round.kind)
  const out: Answers = {}
  for (const x of r.rows) {
    const item = items.find((i) => i.key === String(x.item_key))
    if (!item) continue
    let raw: unknown = {}
    try { raw = JSON.parse(String(x.value)) } catch { /* 読めない値は空として扱う */ }
    out[item.key] = { state: String(x.state) as AnswerState, value: cleanValue(item, raw), carried: Number(x.carried) === 1, updated_at: String(x.updated_at) }
  }
  return out
}

export async function saveAnswer(roundId: string, key: string, state: AnswerState | null, value: Value) {
  if (!state) {
    await db.execute({ sql: 'DELETE FROM shindan_answers WHERE round_id = ? AND item_key = ?', args: [roundId, key] })
    return
  }
  await db.execute({
    sql: `INSERT INTO shindan_answers (round_id, item_key, state, value, carried, updated_at) VALUES (?, ?, ?, ?, 0, datetime('now'))
      ON CONFLICT (round_id, item_key) DO UPDATE SET state = excluded.state, value = excluded.value, carried = 0, updated_at = excluded.updated_at`,
    args: [roundId, key, state, JSON.stringify(value)],
  })
}

export type DiagnosisInput = { name: string; kind: Kind; diagnosed_on: string; source: string; items: Diagnosis }

/** 診断を保存する。roundId がなければ、会社と1回目を新しく作る */
export async function saveDiagnosis(roundId: string | null, d: DiagnosisInput): Promise<string> {
  await initShindanSchema()
  const round = roundId ? await getRound(roundId) : null
  if (roundId && !round) throw new Error('round_not_found')
  const id = round?.id ?? randomUUID()
  const company = round?.company_id ?? randomUUID()
  await db.batch([
    { sql: 'INSERT INTO shindan_companies (id, name, kind) VALUES (?, ?, ?) ON CONFLICT (id) DO UPDATE SET name = excluded.name, kind = excluded.kind', args: [company, d.name, d.kind] },
    { sql: 'INSERT INTO shindan_rounds (id, company_id, round_no, diagnosed_on, source) VALUES (?, ?, ?, ?, ?) ON CONFLICT (id) DO UPDATE SET diagnosed_on = excluded.diagnosed_on, source = excluded.source', args: [id, company, round?.round_no ?? 1, d.diagnosed_on, d.source] },
    ...ITEM_KEYS.map((k) => ({
      sql: 'INSERT INTO shindan_items (round_id, item_key, status, now_text, add_text) VALUES (?, ?, ?, ?, ?) ON CONFLICT (round_id, item_key) DO UPDATE SET status = excluded.status, now_text = excluded.now_text, add_text = excluded.add_text',
      args: [id, k, d.items[k].status, d.items[k].now, d.items[k].add],
    })),
  ], 'write')
  return id
}

/** URL を出す。同じ会社の前の回の URL は止める */
export async function issueUrl(roundId: string) {
  const round = await getRound(roundId)
  if (!round) return
  await db.batch([
    { sql: 'UPDATE shindan_rounds SET token = COALESCE(token, ?), stopped_at = NULL WHERE id = ?', args: [randomBytes(32).toString('base64url'), roundId] },
    { sql: "UPDATE shindan_rounds SET stopped_at = COALESCE(stopped_at, datetime('now')) WHERE company_id = ? AND round_no < ? AND token IS NOT NULL", args: [round.company_id, round.round_no] },
  ], 'write')
}

export async function stopUrl(roundId: string) {
  await db.execute({ sql: "UPDATE shindan_rounds SET stopped_at = datetime('now') WHERE id = ? AND token IS NOT NULL", args: [roundId] })
}

/** 次の回を作る。診断と前回の回答を写す（回答は「前回から」の印つき） */
export async function createNextRound(roundId: string): Promise<string | null> {
  const round = await getRound(roundId)
  if (!round) return null
  const latest = (await getOtherRounds(round.company_id))[0]
  if (latest.id !== round.id) return latest.id
  const id = randomUUID()
  await db.batch([
    { sql: "INSERT INTO shindan_rounds (id, company_id, round_no, diagnosed_on, source) VALUES (?, ?, ?, date('now', '+9 hours'), ?)", args: [id, round.company_id, round.round_no + 1, round.source] },
    { sql: 'INSERT INTO shindan_items (round_id, item_key, status, now_text, add_text) SELECT ?, item_key, status, now_text, add_text FROM shindan_items WHERE round_id = ?', args: [id, round.id] },
    { sql: "INSERT INTO shindan_answers (round_id, item_key, state, value, carried, updated_at) SELECT ?, item_key, state, value, 1, updated_at FROM shindan_answers WHERE round_id = ? AND state <> 'ok'", args: [id, round.id] },
  ], 'write')
  return id
}

/** 日本時間の「12月24日 14:32」 */
export function jst(utc: string | null): string {
  if (!utc) return ''
  return new Intl.DateTimeFormat('ja-JP', { timeZone: 'Asia/Tokyo', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' }).format(new Date(`${utc.replace(' ', 'T')}Z`))
}

export function todayJst(): string {
  return new Date(Date.now() + 9 * 3600 * 1000).toISOString().slice(0, 10)
}
