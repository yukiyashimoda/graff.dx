import { getOneartSubmissions, ONEART_LABELS, ONEART_KIND_LABEL } from '@/app/lib/oneart'

// ONEART SAPPORO のサポーターのフォームで届いた内容（2026-12-21）
export const dynamic = 'force-dynamic'

export default async function OneartPage() {
  const list = await getOneartSubmissions()
  return (
    <div className="space-y-6">
      <h1 className="text-xs uppercase tracking-widest text-on-surface-variant">ONEART — サポーターのフォーム（{list.length}件）</h1>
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
    </div>
  )
}
