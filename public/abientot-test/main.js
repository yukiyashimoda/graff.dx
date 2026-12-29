// A bientot furano ほか 採用ページのデモ：言語の切りかえ・職種の開閉・出てくる動き・応募フォーム（送信はつないでいない）
(() => {
  const root = document.documentElement
  const els = [...document.querySelectorAll('[data-en]')]
  els.forEach(e => { e.dataset.ja = e.innerHTML })
  const alts = [...document.querySelectorAll('[data-en-alt]')]
  alts.forEach(e => { e.dataset.jaAlt = e.alt })
  const titles = { ja: document.title, en: 'Join our team | Furano wagyu sukiyaki A bientot furano & sister restaurants' }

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
  const q = new URLSearchParams(location.search).get('lang')
  if (q === 'en') setLang('en')

  document.querySelectorAll('.job-h').forEach(b => b.addEventListener('click', () => {
    const j = b.closest('.job'), open = !j.classList.contains('open')
    j.classList.toggle('open', open); b.setAttribute('aria-expanded', open)
  }))

  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target) } }), { rootMargin: '0px 0px -8% 0px' })
  document.querySelectorAll('.reveal').forEach(e => io.observe(e))

  const head = document.getElementById('head'), float = document.querySelector('.float'), entry = document.getElementById('entry')
  const onScroll = () => {
    const y = scrollY
    head.classList.toggle('solid', y > 40)
    const r = entry.getBoundingClientRect()
    float.classList.toggle('show', y > innerHeight * .8 && r.top > innerHeight)
  }
  addEventListener('scroll', onScroll, { passive: true }); onScroll()

  const form = document.getElementById('form')
  form.addEventListener('submit', ev => {
    ev.preventDefault()
    let ok = true
    form.querySelectorAll('.fld').forEach(f => { const bad = !f.querySelector('input').value.trim(); f.classList.toggle('err', bad); if (bad) ok = false })
    if (!ok) return
    form.querySelector('.send').hidden = true
    form.querySelector('.done').hidden = false
  })
})()
