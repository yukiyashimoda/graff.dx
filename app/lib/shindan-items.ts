// 求人23項目＋基本4項目の定義。画面とサーバーの両方で使う（2026-12-24）
// 答える欄の種類：text＝文、short＝短い文、num＝数字、one＝1つ選ぶ、many＝いくつでも選ぶ、rows＝左右2列の行

export type Status = 'a' | 'b' | 'c'
export type Kind = 'night' | 'general'
export type AnswerState = 'answered' | 'ok' | 'undecided' | 'skip'

export type Field =
  | { t: 'text'; id: string; label?: string; ph?: string }
  | { t: 'short'; id: string; label: string; ph?: string }
  | { t: 'num'; id: string; label: string; unit: string }
  | { t: 'one'; id: string; opts: string[] }
  | { t: 'many'; id: string; opts: string[] }
  | { t: 'rows'; id: string; left: string[]; ph: string[]; leftPh?: string }

export type Value = Record<string, string | string[] | [string, string][]>
export type Item = { key: string; name: string; fields: Field[] }

export const STATUS_LABEL: Record<Status, string> = { a: '書けている', b: 'もう一歩', c: 'これから' }
export const KIND_LABEL: Record<Kind, string> = { night: '夜のお店', general: '一般の会社' }
export const STATE_LABEL: Record<AnswerState, string> = { answered: '答えた', ok: '確認ずみ', undecided: '未定', skip: '載せない' }

const text = (ph?: string, id = 'text', label?: string): Field => ({ t: 'text', id, ph, label })
const num = (id: string, label: string, unit: string): Field => ({ t: 'num', id, label, unit })

export function getItems(kind: Kind): Item[] {
  const night = kind === 'night'
  return [
    { key: 'pay', name: '給与', fields: night
      ? [num('new', '未経験の最初の時給', '円'), num('exp', '経験のある方の時給', '円〜'), text('ほかに決まりがあれば')]
      : [{ t: 'one', id: 'unit', opts: ['月給', '日給', '時給'] }, num('from', '下の金額', '円から'), num('to', '上の金額', '円まで'), text('手当など、ほかに決まりがあれば')] },
    { key: '1', name: '競合と比べた強み', fields: [num('since', night ? 'お店を始めた年' : '会社ができた年', '年'), text('自信のあるところ')] },
    { key: '2', name: '扱う商材・サービスの詳細', fields: [text(night ? '例：個室4部屋、カラオケつき' : '例：扱っている商品、お客様の業種')] },
    { key: '3', name: '仕事内容の詳細', fields: [text()] },
    { key: '4', name: '1日の流れ・業務量', fields: [{ t: 'rows', id: 'rows', left: ['', '', ''], ph: night ? ['例：着がえとヘアメイク', '', ''] : ['例：出勤、朝礼', '', ''], leftPh: '時刻' }] },
    { key: '5', name: '研修の有無と内容', fields: [text('教えること'), { t: 'short', id: 'term', label: '期間', ph: '例：3日、1か月' }] },
    { key: '6', name: 'どのように独り立ちするか', fields: [{ t: 'rows', id: 'rows', left: ['1日目', '1週間', '1か月'], ph: [night ? '例：先輩の席に着く' : '例：先輩の仕事を見る', '', ''] }] },
    { key: '7', name: '会社の社会的責任（CSR）', fields: [text('例：地域の活動、寄付')] },
    { key: '8', name: '勤務時間・残業時間の詳細', fields: [text()] },
    { key: '9', name: '職場の男女比率', fields: [num('f', '女性', '人'), num('m', '男性', '人')] },
    { key: '10', name: '年齢の比率', fields: [num('a20', '20代まで', '人'), num('a30', '30代', '人'), num('a40', '40代', '人'), num('a50', '50代', '人'), num('a60', '60代以上', '人')] },
    { key: '11', name: '年間休日数', fields: [num('days', '1年で', '日'), { t: 'many', id: 'off', opts: ['土曜', '日曜', '祝日', 'お盆', '年末年始'] }] },
    { key: '12', name: '週休・長期休暇の有無', fields: [text()] },
    { key: '13', name: '福利厚生（育休など）', fields: night
      ? [{ t: 'one', id: 'ride', opts: ['送りあり', '送りなし'] }, text('送りの範囲と料金、ほかの待遇')]
      : [{ t: 'many', id: 'has', opts: ['社会保険', '育休', '通勤手当', '社宅・寮', '食事'] }, text('ほかの待遇')] },
    { key: '14', name: '資格取得支援制度', fields: [{ t: 'one', id: 'has', opts: ['ある', 'ない', 'これから考える'] }, text('あるときは、内容を書いてください')] },
    { key: '15', name: 'ワークライフバランスの取り組み', fields: [text()] },
    { key: '16', name: '働きやすい環境づくりの工夫', fields: [text()] },
    { key: '17', name: 'スタッフインタビュー', fields: [{ t: 'one', id: 'who', opts: ['話を聞ける人がいる', 'これから声をかける', 'むずかしい'] }, num('a20', '20代まで', '人'), num('a30', '30代', '人'), num('a40', '40代以上', '人')] },
    { key: '18', name: 'モデル年収（年数・年齢・役職）', fields: [{ t: 'rows', id: 'rows', left: ['1年目', '3年目'], ph: [night ? '例：週2日で月20万円' : '例：25歳、年収320万円', ''] }] },
    { key: '19', name: 'キャリア構築の流れ', fields: [text('例：どんなときに、いくら上がるか')] },
    { key: '20', name: 'その他の待遇（昇給・手当など）', fields: [text()] },
    { key: '21', name: '必須のスキル・免許・経験', fields: [text()] },
    { key: '22', name: 'あったら嬉しい経験・スキル', fields: [text()] },
    { key: '23', name: '活躍している人の人物像', fields: [text('例：前の仕事、週に何日働いているか')] },
    { key: 'place', name: '勤務地', fields: [text()] },
    { key: 'type', name: '雇用形態', fields: [{ t: 'many', id: 'types', opts: ['正社員', '契約社員', 'アルバイト・パート', '業務委託'] }, text()] },
    { key: 'flow', name: '選考の流れ', fields: [text('例：返事までの日数、面接に持ってくるもの')] },
  ]
}

export const ITEM_KEYS = getItems('general').map((i) => i.key)
export const TOTAL = ITEM_KEYS.length
export const noLabel = (key: string) => (/^\d+$/.test(key) ? key : '基本')

const cut = (v: unknown, max: number) => (typeof v === 'string' ? v.replace(/\r\n?/g, '\n').slice(0, max) : '')

/** 送られてきた値を、決まった欄と長さだけに整える。知らない欄や選択肢は捨てる */
export function cleanValue(item: Item, raw: unknown): Value {
  const src = raw && typeof raw === 'object' && !Array.isArray(raw) ? (raw as Record<string, unknown>) : {}
  const out: Value = {}
  for (const f of item.fields) {
    const v = src[f.id]
    if (f.t === 'text') { const s = cut(v, 3000); if (s.trim()) out[f.id] = s }
    else if (f.t === 'short') { const s = cut(v, 200); if (s.trim()) out[f.id] = s }
    else if (f.t === 'num') { const s = cut(v, 20); if (s.trim()) out[f.id] = s }
    else if (f.t === 'one') { if (typeof v === 'string' && f.opts.includes(v)) out[f.id] = v }
    else if (f.t === 'many') { const a = Array.isArray(v) ? f.opts.filter((o) => (v as unknown[]).includes(o)) : []; if (a.length) out[f.id] = a }
    else if (Array.isArray(v)) {
      const rows = (v as unknown[]).slice(0, 15).map((r) => (Array.isArray(r) ? [cut(r[0], 60), cut(r[1], 500)] : ['', '']) as [string, string])
      if (rows.some((r) => r[1].trim())) out[f.id] = rows
    }
  }
  return out
}

/** 回答を読める文にする（管理画面とメール） */
export function valueToLines(item: Item, value: Value): string[] {
  const lines: string[] = []
  let nums: string[] = []
  const flush = () => { if (nums.length) { lines.push(nums.join('、')); nums = [] } }
  for (const f of item.fields) {
    const v = value[f.id]
    if (v === undefined) continue
    if (f.t === 'num') { nums.push(`${f.label} ${v}${f.unit}`); continue }
    flush()
    if (f.t === 'text') lines.push(...String(v).trim().split('\n'))
    else if (f.t === 'short') lines.push(`${f.label} ${v}`)
    else if (f.t === 'one') lines.push(String(v))
    else if (f.t === 'many') lines.push((v as string[]).join('、'))
    else for (const [l, r] of v as [string, string][]) if (r.trim()) lines.push(`${l.trim()} ${r.trim()}`.trim())
  }
  flush()
  return lines
}
