// A bientot furano ほか 採用ページのデモ：言語の切りかえ・頭の色・条件のシート・下の応募ボタン・応募フォーム（送信はつないでいない）
(() => {
  const root = document.documentElement
  const els = [...document.querySelectorAll('[data-en]')]
  els.forEach(e => { e.dataset.ja = e.innerHTML })
  const alts = [...document.querySelectorAll('[data-en-alt]')]
  alts.forEach(e => { e.dataset.jaAlt = e.alt })
  const titles = { ja: document.title, en: 'Staff wanted | Furano wagyu sukiyaki A bientot furano' }

  function setLang(l) {
    root.lang = l; root.dataset.lang = l
    els.forEach(e => { e.innerHTML = l === 'en' ? e.dataset.en : e.dataset.ja })
    alts.forEach(e => { e.alt = l === 'en' ? e.dataset.enAlt : e.dataset.jaAlt })
    document.title = titles[l]
    document.querySelectorAll('[data-set-lang]').forEach(b => b.setAttribute('aria-pressed', b.dataset.setLang === l))
    const u = new URL(location.href); l === 'en' ? u.searchParams.set('lang', 'en') : u.searchParams.delete('lang')
    history.replaceState(null, '', u)
  }
  document.querySelectorAll('[data-set-lang]').forEach(b => b.addEventListener('click', () => setLang(b.dataset.setLang)))
  if (new URLSearchParams(location.search).get('lang') === 'en') setLang('en')

  // 条件のシート
  document.querySelectorAll('[data-open]').forEach(b => b.addEventListener('click', () => document.getElementById(b.dataset.open).showModal()))
  document.querySelectorAll('.card').forEach(c => {
    const b = c.querySelector('[data-open]')
    c.querySelector('figure').addEventListener('click', () => b.click())
    c.querySelector('figure').style.cursor = 'pointer'
  })
  document.querySelectorAll('dialog.sheet').forEach(d => {
    d.querySelector('.close').addEventListener('click', () => d.close())
    d.addEventListener('click', e => { if (e.target === d) d.close() })
    d.querySelector('[data-pick]').addEventListener('click', e => {
      const r = document.querySelector(`input[name="job"][value="${e.currentTarget.dataset.pick}"]`)
      if (r) r.checked = true
      d.close()
    })
  })

  const head = document.getElementById('head'), hero = document.querySelector('.hero'), float = document.querySelector('.float'), entry = document.getElementById('entry')
  const onScroll = () => {
    const past = hero.getBoundingClientRect().bottom < 72
    head.classList.toggle('on', past)
    float.classList.toggle('show', past && entry.getBoundingClientRect().top > innerHeight)
  }
  addEventListener('scroll', onScroll, { passive: true }); onScroll()

  const form = document.getElementById('form')
  form.addEventListener('submit', ev => {
    ev.preventDefault()
    let ok = true
    form.querySelectorAll('.field').forEach(f => { const bad = !f.querySelector('input').value.trim(); f.classList.toggle('err', bad); if (bad) ok = false })
    if (!ok) return
    form.querySelector('.send').hidden = true
    form.querySelector('.done').hidden = false
  })
})()
