// graff.dx の試作にだけ入れる動き
// 1) oneart と同じく、区切りが画面の55%に来たら、うしろの背景1枚を「その区切りの色か写真」に入れかえる
// 2) 点検の流れ：線が読んだ位置まで伸び、届いた段が点く
(function () {
  var html = document.documentElement;
  var PH = {
    night: ['/taiki-test/img/night.jpg', 'linear-gradient(180deg, rgba(4,26,59,.9) 0%, rgba(4,26,59,.66) 50%, rgba(4,26,59,.86) 100%)', 'center'],
        portrait: ['/taiki-test/img/portrait.jpg', 'linear-gradient(90deg, rgba(42,138,172,.94) 0%, rgba(42,138,172,.84) 50%, rgba(42,138,172,.6) 100%)', '70% 30%']
  };
  function isDark(rgb) {
    var m = rgb.match(/\d+(\.\d+)?/g); if (!m) return true;
    return (0.299 * m[0] + 0.587 * m[1] + 0.114 * m[2]) < 140;
  }
  // 冒頭以外の区切りのうち、白の区切りと写真の区切りだけを透明にして、うしろの背景1枚で見せる。
  // 画面全体が入れかわるのは写真の区切り（停電・お問い合わせ）に来たときだけ。ほかは白のまま。
  var all = [].slice.call(document.querySelectorAll('.page > section')).slice(1).map(function (s) {
    var photo = s.getAttribute('data-photo');
    var bg = getComputedStyle(s).backgroundColor;
    var white = !photo && /^rgb\(255, 255, 255\)$/.test(bg);
    return { el: s, photo: photo, see: !!photo || white, dark: !!photo };
  });
  var secs = all.filter(function (o) { return o.see; });
  html.classList.add('js');
  secs.forEach(function (o) { o.el.classList.add('tsec'); });

  var stage = document.createElement('div');
  stage.className = 'bgstage';
  stage.setAttribute('aria-hidden', 'true');
  var layers = {};
  Object.keys(PH).forEach(function (k) {
    var d = document.createElement('div');
    d.className = 'ph';
    d.style.backgroundImage = PH[k][1] + ', url(' + PH[k][0] + ')';
    d.style.backgroundPosition = 'center, ' + PH[k][2];
    stage.appendChild(d);
    layers[k] = d;
  });
  document.body.insertBefore(stage, document.body.firstChild);

  var steps = document.querySelector('.flow-steps');
  var line = steps && steps.querySelector('.flowline');
  var items = steps ? [].slice.call(steps.querySelectorAll('li')) : [];
  var current = null, ticking = false;

  // 冒頭のあたり（まだどの区切りにも来ていない）は紺、写真の区切りは写真、それ以外は白
  function setTheme(key) {
    if (key === current) return;
    current = key;
    var dark = key !== 'white';
    stage.style.backgroundColor = key === 'white' ? '#ffffff' : (key === 'portrait' ? 'rgb(42, 138, 172)' : 'rgb(4, 26, 59)');
    Object.keys(layers).forEach(function (k) { layers[k].classList.toggle('on', key === k); });
    secs.forEach(function (s) { s.el.classList.toggle('dim', s.dark !== dark); });
  }

  function update() {
    ticking = false;
    var vh = window.innerHeight, mid = vh * 0.55, act = null;
    all.forEach(function (o) { if (o.el.getBoundingClientRect().top <= mid) act = o; });
    setTheme(!act ? 'navy' : (act.photo || 'white'));
    if (steps) {
      var sr = steps.getBoundingClientRect();
      var start = sr.top + 36, len = sr.height - 72;
      var p = Math.max(0, Math.min(1, (mid - start) / len));
      line.style.setProperty('--h', (p * len).toFixed(1) + 'px');
      var reach = start + p * len;
      items.forEach(function (li) { li.classList.toggle('on', li.getBoundingClientRect().top + 42 <= reach + 1); });
    }
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  window.addEventListener('load', update);
  update();

  // 停電の数字・点・メーター：区切りが画面に入ったら1回だけ動かす。一度動いたら外さない（2026-12-18）
  (function () {
    var targets = [].slice.call(document.querySelectorAll('.count, .needle')).map(function (el) { return el.closest('section'); })
      .filter(function (s, i, a) { return s && a.indexOf(s) === i; });
    if (!('IntersectionObserver' in window)) { targets.forEach(function (s) { s.classList.add('run'); }); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('run'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -40% 0px' });
    targets.forEach(function (s) { io.observe(s); });
  })();
})();

/* お問い合わせフォーム（2026-12-21）：送信はドメインを取ってからつなぐ。今は電話を案内する */
(function () {
  var f = document.getElementById('contact-form');
  if (!f) return;
  f.addEventListener('submit', function (e) {
    e.preventDefault();
    var note = document.getElementById('cf-note');
    if (note) { note.hidden = false; note.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
  });
})();
