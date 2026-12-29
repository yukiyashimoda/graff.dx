// A bientot furano ほか 採用ページのデモ：言語の切りかえ・下の応募ボタン・応募フォーム（送信はつないでいない）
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

  const float = document.querySelector('.float'), hero = document.querySelector('.hero-actions'), entry = document.getElementById('entry')
  const onScroll = () => {
    const past = hero.getBoundingClientRect().bottom < 0
    const atForm = entry.getBoundingClientRect().top < innerHeight
    float.classList.toggle('show', past && !atForm)
  }
  addEventListener('scroll', onScroll, { passive: true }); onScroll()

  const form = document.getElementById('form')
  form.addEventListener('submit', ev => {
    ev.preventDefault()
    let ok = true
    form.querySelectorAll('.field').forEach(f => { const bad = !f.querySelector('input').value.trim(); f.classList.toggle('err', bad); if (bad) ok = false })
    if (!ok) return
    form.querySelector('.btn').hidden = true
    form.querySelector('.done').hidden = false
  })
})()
