'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { getItems, noLabel, TOTAL, type AnswerState, type Field, type Item, type Kind, type Status, type Value } from '@/app/lib/shindan-items'

type Diagnosis = Record<string, { status: Status; now: string; add: string }>
type Ans = { state: AnswerState; value: Value; carried: boolean }
type Props = { token: string; company: string; kind: Kind; diagnosedOn: string; diagnosis: Diagnosis; initial: Record<string, Ans>; sentAt: string }

const GROUPS: [Status, string, string][] = [
  ['c', 'これから', 'まだ書かれていないところ'],
  ['b', 'もう一歩', '足すと、もっと伝わるところ'],
  ['a', '書けている', '合っているか、確かめるだけ'],
]

const hasValue = (v: Value) => Object.values(v).some((x) => (typeof x === 'string' ? x.trim() !== '' : (x as unknown[]).some((y) => (Array.isArray(y) ? String(y[1]).trim() !== '' : true))))
const clock = () => new Date().toLocaleTimeString('ja-JP', { hour: '2-digit', minute: '2-digit' })
const day = (s: string) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s); return m ? `${m[1]}年${+m[2]}月${+m[3]}日` : s }

/** 改行を言葉の切れ目だけにする（Safari は言葉の途中で折れるため） */
function Phrase({ children }: { children: string }) {
  // 句読点のあと・ひらがなから漢字やカタカナに変わる所で切る（古い Safari のため、後読みの正規表現は使わない）
  const parts: string[] = ['']
  const c = [...children]
  c.forEach((ch, i) => {
    const prev = c[i - 1]
    if (prev && ((/[。、・]/.test(prev) && !/[。、・]/.test(ch)) || (/[ぁ-ん]/.test(prev) && /[一-龥ァ-ヴ0-9]/.test(ch)))) parts.push('')
    parts[parts.length - 1] += ch
  })
  return <>{parts.map((p, i) => <span key={i}>{i > 0 && <wbr />}{p}</span>)}</>
}

export default function KakuninForm({ token, company, kind, diagnosedOn, diagnosis, initial, sentAt }: Props) {
  const items = useMemo(() => getItems(kind), [kind])
  const status = (k: string): Status => diagnosis[k]?.status ?? 'c'
  const [ans, setAns] = useState(initial)
  const latest = useRef(initial)
  const ordered = useMemo(() => GROUPS.flatMap(([s]) => items.filter((i) => (diagnosis[i.key]?.status ?? 'c') === s)), [items, diagnosis])
  const done = (k: string) => !!ans[k] && !ans[k].carried
  const [open, setOpen] = useState<Set<string>>(() => {
    const first = ordered.find((i) => (diagnosis[i.key]?.status ?? 'c') !== 'a' && !(initial[i.key] && !initial[i.key].carried))
    return new Set(first ? [first.key] : [])
  })
  const [note, setNote] = useState('自動で保存します')
  const [bad, setBad] = useState(false)
  const [view, setView] = useState<'form' | 'sent'>('form')
  const [sending, setSending] = useState(false)
  const [sendErr, setSendErr] = useState('')
  const [lastSent, setLastSent] = useState(sentAt)
  const [changed, setChanged] = useState(false)

  // ── 自動保存：項目ごとに少し待ってから送る。失敗したら残しておき、送り直す ──
  const dirty = useRef(new Map<string, number>())
  const seq = useRef(0)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const running = useRef<Promise<boolean> | null>(null)
  const url = `/api/kakunin/${token}`
  const body = (k: string) => JSON.stringify({ key: k, state: latest.current[k]?.state ?? null, value: latest.current[k]?.value ?? {} })

  const push = async (): Promise<boolean> => {
    while (dirty.current.size) {
      const [k, n] = dirty.current.entries().next().value as [string, number]
      try {
        const res = await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: body(k) })
        if (res.status === 404) { setBad(true); setNote('このURLは止まっています'); return false }
        if (!res.ok) throw new Error(String(res.status))
        if (dirty.current.get(k) === n) dirty.current.delete(k)
      } catch {
        setBad(true)
        setNote('保存できていません')
        if (timer.current) clearTimeout(timer.current)
        timer.current = setTimeout(flush, 5000)
        return false
      }
    }
    setBad(false)
    setNote(`自動で保存しました　${clock()}`)
    return true
  }
  const flush = (): Promise<boolean> => {
    if (timer.current) { clearTimeout(timer.current); timer.current = null }
    running.current ??= push().finally(() => { running.current = null })
    return running.current
  }
  const put = (k: string, a: Ans | null, wait = 700) => {
    const next = { ...latest.current }
    if (a) next[k] = a; else delete next[k]
    latest.current = next
    setAns(next)
    setChanged(true)
    dirty.current.set(k, ++seq.current)
    if (timer.current) clearTimeout(timer.current)
    timer.current = setTimeout(flush, wait)
  }
  useEffect(() => {
    // 画面を閉じるときに、まだ送っていない分を送りきる
    const last = () => { for (const k of dirty.current.keys()) fetch(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: body(k), keepalive: true }).catch(() => {}) }
    const hide = () => { if (document.visibilityState === 'hidden') last() }
    window.addEventListener('pagehide', last)
    document.addEventListener('visibilitychange', hide)
    return () => { window.removeEventListener('pagehide', last); document.removeEventListener('visibilitychange', hide) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const write = (item: Item, id: string, v: Value[string]) => {
    const value = { ...(latest.current[item.key]?.value ?? {}), [id]: v }
    put(item.key, hasValue(value) ? { state: 'answered', value, carried: false } : null)
  }
  const mark = (item: Item, s: AnswerState) => {
    const cur = latest.current[item.key]
    const value = cur?.value ?? {}
    const off = cur?.state === s && !cur.carried
    if (off) put(item.key, hasValue(value) ? { state: 'answered', value, carried: false } : null, 0)
    else put(item.key, { state: s, value, carried: false }, 0)
  }

  const goTo = (k: string) => setTimeout(() => {
    const el = document.getElementById(`i-${k}`)
    if (!el) return
    window.scrollTo({ top: Math.max(0, el.getBoundingClientRect().top + window.scrollY - 16) })
    el.querySelector<HTMLElement>('button')?.focus({ preventScroll: true })
  }, 30)
  const toggle = (k: string) => setOpen((o) => { const n = new Set(o); if (n.has(k)) n.delete(k); else n.add(k); return n })
  const next = (item: Item) => {
    // 前回の回答をそのまま使うときは、「次の項目へ」で今回の回答にする
    const cur = latest.current[item.key]
    if (cur?.carried) put(item.key, { ...cur, carried: false }, 0)
    else flush()
    const i = ordered.indexOf(item)
    const rest = [...ordered.slice(i + 1), ...ordered.slice(0, i)].find((x) => { const a = latest.current[x.key]; return !a || a.carried })
    setOpen((o) => { const n = new Set(o); n.delete(item.key); if (rest && status(rest.key) !== 'a') n.add(rest.key); return n })
    if (rest) goTo(rest.key)
    else setTimeout(() => document.getElementById('end')?.scrollIntoView({ block: 'center' }), 30)
  }
  const send = async () => {
    setSending(true)
    setSendErr('')
    // 打っている途中の分まで保存してから送る
    let ok = await flush()
    if (ok && dirty.current.size) ok = await flush()
    try {
      if (!ok) throw new Error('save')
      const res = await fetch(`${url}/send`, { method: 'POST' })
      if (!res.ok) throw new Error(((await res.json().catch(() => ({}))) as { error?: string }).error ?? 'send')
      setLastSent(new Date().toLocaleString('ja-JP', { month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' }))
      setChanged(false)
      setView('sent')
      window.scrollTo({ top: 0 })
    } catch (e) {
      const m = e instanceof Error ? e.message : ''
      setSendErr(m === 'empty' ? 'まだ回答がありません。1つ以上答えてから送ってください。' : '送れませんでした。電波の届く所で、もう一度押してください。')
    }
    setSending(false)
  }

  const count = items.filter((i) => done(i.key)).length
  const open4 = ordered.filter((i) => !done(i.key) || ans[i.key].state === 'undecided')

  if (view === 'sent') {
    return (
      <div className="kk">
        <header className="hd"><b>{company} 様</b><span>{lastSent}</span></header>
        <main className="narrow">
          <h1>送りました<br />ありがとうございます</h1>
          <p className="lead">いただいた内容で、求人の文を直します。<br />直したいところが出たら、同じURLを開いてください。</p>
          {open4.length > 0 && (
            <section className="g">
              <div className="gh"><h2>まだ空いている{open4.length}項目</h2></div>
              <ul className="rest">
                {open4.map((i) => (
                  <li key={i.key}><b>{i.name}</b><button type="button" className="go" onClick={() => { setView('form'); if (status(i.key) !== 'a') setOpen(new Set([i.key])); goTo(i.key) }}>答える</button></li>
                ))}
              </ul>
              <p className="nt">分かったときに、足していただければ大丈夫です。</p>
            </section>
          )}
          <p className="back"><button type="button" className="bt" onClick={() => { setView('form'); setOpen(new Set()); window.scrollTo({ top: 0 }) }}>回答を見る・直す</button></p>
        </main>
      </div>
    )
  }

  return (
    <div className="kk">
      <header className="hd"><b>{company} 様</b><span className={bad ? 'bad' : ''} role="status">{note}</span></header>
      <main className="two">
        <div className="intro">
          <h1>求人の内容を<br />確かめてください</h1>
          <p className="lead"><Phrase>求人の23項目と、給与などの基本4項目です。いまの求人を見て、先にこちらで分かるところを入れました。</Phrase></p>
          <div className="pr"><span>あと</span><b>{TOTAL - count}</b><span>項目</span></div>
          <div className="st" role="img" aria-label={`${TOTAL}項目のうち${count}項目に答えました`}>
            {items.map((_, i) => <i key={i} style={i < count ? { background: mix(i / Math.max(count - 1, 1)) } : undefined} />)}
          </div>
          <p className="nt">途中で閉じても、同じURLから続けられます。<br />スタッフの名前や電話番号は書かないでください。</p>
          <p className="nt">診断した日　{day(diagnosedOn)}<br />株式会社クオン</p>
          <ul className="jump">
            {GROUPS.map(([s, t]) => { const n = items.filter((i) => status(i.key) === s).length; return n ? <li key={s}><a href={`#g-${s}`}>{t}<span>{n}項目</span></a></li> : null })}
          </ul>
        </div>
        <div>
          {GROUPS.map(([s, t, d]) => {
            const list = items.filter((i) => status(i.key) === s)
            if (!list.length) return null
            return (
              <section className="g" id={`g-${s}`} key={s}>
                <div className="gh"><h2>{t}</h2><span>{d}</span></div>
                {list.map((item) => {
                  const a = ans[item.key]
                  const dg = diagnosis[item.key] ?? { status: 'c', now: '', add: '' }
                  const fields = <Fields item={item} value={a?.value ?? {}} write={(id, v) => write(item, id, v)} />
                  if (s === 'a') {
                    const ok = done(item.key) && a.state === 'ok'
                    const edit = open.has(item.key) || (!!a && a.state === 'answered')
                    return (
                      <div className={`ok${done(item.key) ? ' sel' : ''}`} id={`i-${item.key}`} key={item.key}>
                        <span className="no">{noLabel(item.key)}</span><h3 className="nm">{item.name}</h3>
                        <p className="tx kp"><Phrase>{dg.now}</Phrase></p>
                        {dg.add && <dl className="qa ad"><div><dt>足すとよいこと</dt><dd className="kp"><Phrase>{dg.add}</Phrase></dd></div></dl>}
                        <div className="ch">
                          <button type="button" aria-pressed={ok} onClick={() => { setOpen((o) => { const n = new Set(o); n.delete(item.key); return n }); mark(item, 'ok') }}>このままでよい</button>
                          <button type="button" aria-pressed={edit && !ok} onClick={() => {
                            if (edit && !ok) { if (!a || a.state !== 'answered') toggle(item.key); return }
                            setOpen((o) => new Set(o).add(item.key))
                            // 今の文を写しておき、違うところだけ直せるようにする
                            const first = item.fields.find((f) => f.t === 'text')
                            const value = a && hasValue(a.value) ? a.value : first ? { [first.id]: dg.now } : {}
                            if (hasValue(value)) put(item.key, { state: 'answered', value, carried: false }, 0)
                            else put(item.key, null, 0)
                          }}>直す</button>
                        </div>
                        {edit && !ok && <div className="fd in">{fields}</div>}
                      </div>
                    )
                  }
                  const isOpen = open.has(item.key)
                  return (
                    <div className={`it${isOpen ? ' open' : ''}`} id={`i-${item.key}`} key={item.key}>
                      <button type="button" className="su" aria-expanded={isOpen} onClick={() => toggle(item.key)}>
                        <span className="no">{noLabel(item.key)}</span><span className="nm">{item.name}</span>
                        {isOpen ? <span className="cl">閉じる</span> : done(item.key)
                          ? <span className="dn">{a.state === 'undecided' ? '未定' : a.state === 'skip' ? '載せない' : '答えました'}</span>
                          : <span className="go">{a?.carried ? '前回の回答' : '答える'}</span>}
                      </button>
                      {isOpen && (
                        <div className="bd">
                          <dl className="qa">
                            <div><dt>いまの求人</dt><dd className="kp"><Phrase>{dg.now || '書かれていません。'}</Phrase></dd></div>
                            {dg.add && <div><dt>足すとよいこと</dt><dd className="kp"><Phrase>{dg.add}</Phrase></dd></div>}
                          </dl>
                          {a?.carried && <p className="nt cr">前回の回答が入っています。同じなら「次の項目へ」を押してください。</p>}
                          <div className="fd">{fields}</div>
                          <div className="ac">
                            <button type="button" className="bt" onClick={() => next(item)}>次の項目へ</button>
                            <div className="ch">
                              <button type="button" aria-pressed={done(item.key) && a.state === 'undecided'} onClick={() => mark(item, 'undecided')}>まだ決まっていない</button>
                              <button type="button" aria-pressed={done(item.key) && a.state === 'skip'} onClick={() => mark(item, 'skip')}>載せない</button>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  )
                })}
              </section>
            )
          })}
          <div className="end" id="end">
            <p>{lastSent && changed ? <>{lastSent}に送ったあと、直したところがあります。<br />もう一度送ると、担当者に届きます。</>
              : lastSent ? <>{lastSent}に送りました。<br />直したときは、もう一度送ってください。</>
              : <>空いている項目があっても送れます。<br />送ったあとも、同じURLから直せます。</>}</p>
            <button type="button" className="bt" disabled={sending} onClick={send}>{sending ? '送っています' : 'この内容で送る'}</button>
            {sendErr && <p className="er" role="alert">{sendErr}</p>}
          </div>
        </div>
      </main>
    </div>
  )
}

function mix(k: number) {
  const a = [0x6f, 0xd3, 0xf5], b = [0x3e, 0xd5, 0x98]
  return `rgb(${a.map((x, i) => Math.round(x + (b[i] - x) * k)).join(',')})`
}

function Fields({ item, value, write }: { item: Item; value: Value; write: (id: string, v: Value[string]) => void }) {
  // 数字の欄は横に並べる
  const groups: Field[][] = []
  for (const f of item.fields) {
    const g = groups[groups.length - 1]
    if (f.t === 'num' && g?.[0].t === 'num') g.push(f); else groups.push([f])
  }
  const s = (id: string) => (typeof value[id] === 'string' ? (value[id] as string) : '')
  return groups.map((g) => {
    const f = g[0]
    const id = `f-${item.key}-${f.id}`
    if (f.t === 'num') return (
      <div className="nums" key={f.id}>{g.map((n) => n.t === 'num' && (
        <label className="num" key={n.id}><span>{n.label}</span><input type="text" inputMode="numeric" maxLength={20} value={s(n.id)} onChange={(e) => write(n.id, e.target.value)} /><i>{n.unit}</i></label>
      ))}</div>
    )
    if (f.t === 'text') return <Area key={f.id} id={id} label={f.ph || item.name} ph={f.ph} value={s(f.id)} onChange={(v) => write(f.id, v)} />
    if (f.t === 'short') return <label className="sh" key={f.id}><span>{f.label}</span><input type="text" maxLength={200} placeholder={f.ph} value={s(f.id)} onChange={(e) => write(f.id, e.target.value)} /></label>
    if (f.t === 'one') return (
      <div className="ch" role="group" aria-label={item.name} key={f.id}>{f.opts.map((o) => <button type="button" key={o} aria-pressed={value[f.id] === o} onClick={() => write(f.id, value[f.id] === o ? '' : o)}>{o}</button>)}</div>
    )
    if (f.t === 'many') {
      const cur = (Array.isArray(value[f.id]) ? value[f.id] : []) as string[]
      return <div className="ch" role="group" aria-label={item.name} key={f.id}>{f.opts.map((o) => <button type="button" key={o} aria-pressed={cur.includes(o)} onClick={() => write(f.id, cur.includes(o) ? cur.filter((x) => x !== o) : [...cur, o])}>{o}</button>)}</div>
    }
    const rows = (Array.isArray(value[f.id]) && value[f.id].length ? value[f.id] : f.left.map((l) => [l, ''])) as [string, string][]
    return <Rows key={f.id} initial={rows} ph={f.ph} leftPh={f.leftPh} onChange={(r) => write(f.id, r)} />
  })
}

/** 左右2列の行。空の行も画面に残すため、行は自分で持つ */
function Rows({ initial, ph, leftPh, onChange }: { initial: [string, string][]; ph: string[]; leftPh?: string; onChange: (r: [string, string][]) => void }) {
  const [rows, setRows] = useState(initial)
  const edit = (i: number, c: 0 | 1, v: string) => {
    const n = rows.map((r, j) => (j === i ? (c ? [r[0], v] : [v, r[1]]) : r)) as [string, string][]
    setRows(n)
    onChange(n)
  }
  return (
    <>
      <div className="rw">{rows.map((r, i) => (
        <div key={i}>
          <input type="text" aria-label={`${i + 1}行目の${leftPh ?? '時期'}`} maxLength={60} placeholder={leftPh} value={r[0]} onChange={(e) => edit(i, 0, e.target.value)} />
          <input type="text" aria-label={`${i + 1}行目の内容`} maxLength={500} placeholder={ph[i]} value={r[1]} onChange={(e) => edit(i, 1, e.target.value)} />
        </div>
      ))}</div>
      {rows.length < 15 && <button type="button" className="add" onClick={() => setRows([...rows, ['', '']])}>行を足す</button>}
    </>
  )
}

/** 書いた量に合わせて高さが伸びる欄 */
function Area({ id, label, ph, value, onChange }: { id: string; label: string; ph?: string; value: string; onChange: (v: string) => void }) {
  const ref = useRef<HTMLTextAreaElement>(null)
  useEffect(() => { const e = ref.current; if (e) { e.style.height = 'auto'; e.style.height = `${e.scrollHeight + 2}px` } }, [value])
  return <textarea ref={ref} id={id} rows={2} maxLength={3000} aria-label={label} placeholder={ph} value={value} onChange={(e) => onChange(e.target.value)} />
}
