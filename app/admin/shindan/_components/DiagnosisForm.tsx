'use client'

import { startTransition, useActionState } from 'react'
import { saveShindan } from '@/app/actions/shindan'
import { getItems, KIND_LABEL, noLabel, STATUS_LABEL, type Kind, type Status } from '@/app/lib/shindan-items'

type Props = { id?: string; name: string; kind: Kind; diagnosedOn: string; source: string; hasUrl: boolean; items: Record<string, { status: Status; now: string; add: string }> }

export default function DiagnosisForm({ id, name, kind, diagnosedOn, source, hasUrl, items }: Props) {
  const [state, action, pending] = useActionState(saveShindan, null)
  return (
    // action= に渡すと、エラーのときに書いた内容が消えるので onSubmit で送る
    <form onSubmit={(e) => {
      e.preventDefault()
      const f = new FormData(e.currentTarget, (e.nativeEvent as SubmitEvent).submitter)
      startTransition(() => action(f))
    }}>
      {id && <input type="hidden" name="id" value={id} />}
      <div className="top">
        <label className="f"><span>会社の名前</span><input type="text" name="name" defaultValue={name} maxLength={100} /></label>
        <label className="f"><span>診断した日</span><input type="date" name="diagnosed_on" defaultValue={diagnosedOn} /></label>
        <label className="f"><span>見たもの</span><input type="text" name="source" defaultValue={source} maxLength={300} placeholder="例：バイトル、公式サイトの求人案内" /></label>
        <fieldset className="f"><legend>業種（給与などの答える欄が変わります）</legend><div className="sg">
          {(['night', 'general'] as const).map((k) => <label key={k}><input type="radio" name="kind" value={k} defaultChecked={kind === k} />{KIND_LABEL[k]}</label>)}
        </div></fieldset>
      </div>
      {getItems(kind).map((item) => {
        const d = items[item.key]
        return (
          <section className="cd" key={item.key} aria-label={item.name}>
            <div className="ih">
              <h2 className="co">{noLabel(item.key)}　{item.name}</h2>
              <div className="sg" role="radiogroup" aria-label={`${item.name}の診断`}>
                {(['a', 'b', 'c'] as const).map((s) => <label key={s}><input type="radio" name={`s-${item.key}`} value={s} defaultChecked={d?.status === s} />{STATUS_LABEL[s]}</label>)}
              </div>
            </div>
            <div className="tw">
              <label className="f"><span>いまの求人</span><textarea name={`n-${item.key}`} rows={2} maxLength={1000} defaultValue={d?.now} /></label>
              <label className="f"><span>足すとよいこと</span><textarea name={`d-${item.key}`} rows={2} maxLength={1000} defaultValue={d?.add} /></label>
            </div>
          </section>
        )
      })}
      {state?.error && <p className="er" role="alert">{state.error}</p>}
      <div className="bs mt">
        {hasUrl
          ? <button type="submit" name="intent" value="save" className="b p" disabled={pending}>{pending ? '保存しています' : '保存する'}</button>
          : <>
            <button type="submit" name="intent" value="url" className="b p" disabled={pending}>{pending ? '保存しています' : '保存してURLを出す'}</button>
            <button type="submit" name="intent" value="save" className="b" disabled={pending}>保存だけする</button>
          </>}
      </div>
    </form>
  )
}
