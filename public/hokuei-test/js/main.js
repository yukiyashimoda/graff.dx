/* 北英電工 デザイン試作：動き */
(function () {
  var body = document.body;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 読みこみ画面
  function loaded() { body.classList.add('is-loaded'); body.classList.remove('is-loading'); if (typeof onScroll === 'function') onScroll(); }
  if (reduce) { loaded(); }
  else {
    var t0 = Date.now();
    var done = function () { setTimeout(loaded, Math.max(0, 1500 - (Date.now() - t0))); };
    if (document.readyState === 'complete') done(); else window.addEventListener('load', done);
    setTimeout(loaded, 4000);
  }

  // 最初の画面の写真の切りかえ
  var slides = document.querySelectorAll('.kv__slide');
  if (slides.length > 1 && !reduce) {
    var cur = 0;
    setInterval(function () {
      slides[cur].classList.remove('is-on');
      cur = (cur + 1) % slides.length;
      slides[cur].classList.add('is-on');
    }, 5500);
  }

  // 大見出し：白い地に入った行から濃い色に
  var kv = document.querySelector('.kv');
  var lines = document.querySelectorAll('[data-line]');
  var safetyPh = document.querySelector('.safety__ph');
  var safety = document.querySelector('.safety');
  var ticking = false;
  function onScroll() {
    ticking = false;
    if (!kv) return;
    var kb = kv.getBoundingClientRect().bottom;
    lines.forEach(function (l) {
      var r = l.getBoundingClientRect();
      l.classList.toggle('is-dark', r.top + r.height * 0.55 > kb);
    });
    body.classList.toggle('is-scrolled', window.scrollY > window.innerHeight * 0.4);
    if (safety && !reduce) {
      var s = safety.getBoundingClientRect();
      var vh = window.innerHeight;
      var p = (vh - s.top) / (vh + s.height * 0.4);
      p = Math.min(1, Math.max(0, (p - 0.15) / 0.55));
      safetyPh.style.setProperty('--p', p.toFixed(3));
    }
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();
  // CSS や書体の読み込みが終わってから、もう一度判定する
  window.addEventListener('load', onScroll);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(onScroll);

  // フッターに来たら右下の採用ボタンを隠す（スマホ）
  var foot = document.querySelector('.ft');
  if (foot && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (es) {
      body.classList.toggle('is-foot', es[0].isIntersecting);
    }).observe(foot);
  }

  // 画面に入ったら現れる
  var targets = document.querySelectorAll('.rv, .imgrv, .biz, .biz__map, .contact');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.05 });
    targets.forEach(function (t) { io.observe(t); });
  } else {
    targets.forEach(function (t) { t.classList.add('is-in'); });
  }
  // 地図の点と札を順番に
  document.querySelectorAll('.biz__map .dot').forEach(function (d, i) { d.style.transitionDelay = (0.3 + i * 0.06) + 's'; });
  document.querySelectorAll('.biz__tags li').forEach(function (d, i) { d.style.transitionDelay = (0.9 + i * 0.12) + 's'; });

  // メニュー
  var menuBtn = document.querySelector('.hd__menu');
  var drawer = document.getElementById('drawer');
  function setMenu(open) {
    body.classList.toggle('is-menu', open);
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    menuBtn.setAttribute('aria-label', open ? 'メニューを閉じる' : 'メニューを開く');
    drawer.setAttribute('aria-hidden', open ? 'false' : 'true');
  }
  menuBtn.addEventListener('click', function () { setMenu(!body.classList.contains('is-menu')); });
  drawer.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });

  // お知らせのタブ
  var tabs = document.querySelectorAll('.news__tabs button');
  var items = document.querySelectorAll('.news__list li');
  tabs.forEach(function (b) {
    b.addEventListener('click', function () {
      var cat = b.dataset.cat;
      tabs.forEach(function (x) { x.setAttribute('aria-selected', x === b ? 'true' : 'false'); });
      var shown = 0;
      items.forEach(function (li) {
        if (li.classList.contains('empty')) return;
        var on = cat === 'all' || li.dataset.cat === cat;
        li.hidden = !on; if (on) shown++;
      });
      document.querySelector('.news__list .empty').hidden = shown > 0;
    });
  });

  // 採用の章：マウスについてくる丸
  var rec = document.querySelector('.rec');
  if (rec && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    rec.addEventListener('mousemove', function (e) {
      var r = rec.getBoundingClientRect();
      rec.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      rec.style.setProperty('--my', (e.clientY - r.top) + 'px');
      rec.classList.add('is-hover');
    });
    rec.addEventListener('mouseleave', function () { rec.classList.remove('is-hover'); });
  }
})();
