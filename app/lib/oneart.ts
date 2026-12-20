import db from '@/app/lib/db'

// ドメインの移管のときは、コードを直さずに Vercel の設定の値だけを変える（2026-12-21）
// ONEART_SITE_URL：サイトの住所（メールの中の管理画面へのリンク・決済のあとの戻り先）
// ONEART_PAGES_PATH：ONEART のページの置き場所（今は /oneart-test）
// ONEART_MAIL_FROM：知らせのメールの送り元（Resend でドメインの確認が済んだもの）
export const ONEART_SITE_URL = (process.env.ONEART_SITE_URL || 'https://graff-dx.dev').replace(/\/$/, '')
export const ONEART_PAGES_PATH = (process.env.ONEART_PAGES_PATH || '/oneart-test').replace(/\/$/, '')
export const ONEART_MAIL_FROM = process.env.ONEART_MAIL_FROM || 'ONEART SAPPORO <no-reply@graff-dx.dev>'

// ONEART SAPPORO のサポーターのフォーム（お申し込み・ご相談）の受付（2026-12-21）
// 届け先のメールは未定。ONEART_MAIL_TO（カンマ区切り）と RESEND_API_KEY が入ったときだけ知らせを送る。
// 届いた内容は /admin/oneart で見る。

export type OneartKind = 'apply' | 'consult'

export type OneartSubmission = {
  id: number
  kind: OneartKind
  data: Record<string, string>
  status: string
  created_at: string
}

export async function initOneartSchema() {
  await db.execute(`CREATE TABLE IF NOT EXISTS oneart_submissions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    kind TEXT NOT NULL,
    data TEXT NOT NULL,
    status TEXT DEFAULT 'unread',
    created_at TEXT DEFAULT (datetime('now'))
  )`)
}

export async function getOneartSubmissions(): Promise<OneartSubmission[]> {
  await initOneartSchema()
  const r = await db.execute('SELECT id, kind, data, status, created_at FROM oneart_submissions ORDER BY id DESC')
  return r.rows.map((row) => ({
    id: Number(row.id),
    kind: String(row.kind) as OneartKind,
    data: JSON.parse(String(row.data || '{}')),
    status: String(row.status),
    created_at: String(row.created_at),
  }))
}

// 項目の名前（表示順）
export const ONEART_LABELS: Record<string, string> = {
  type: '区分',
  company: '会社名・団体名',
  name: 'お名前',
  kana: 'ふりがな',
  email: 'メール',
  phone: '電話',
  postal: '郵便番号',
  address: '住所',
  plan: 'プラン',
  payment: '支払い方法',
  message: '内容',
  agree: '規約への同意',
}

export const ONEART_KIND_LABEL: Record<OneartKind, string> = { apply: 'お申し込み', consult: 'ご相談' }
