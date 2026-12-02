// graff.dx の試作にだけ入れる動き
// 1) oneart と同じく、区切りが画面の55%に来たら、うしろの背景1枚を「その区切りの色か写真」に入れかえる
// 2) 点検の流れ：線が読んだ位置まで伸び、届いた段が点く
(function () {
  var html = document.documentElement;
  var PH = {
    night: ['/taiki-test/img/night.jpg', 'linear-gradient(180deg, rgba(4,26,59,.9) 0%, rgba(4,26,59,.66) 50%, rgba(4,26,59,.86) 100%)', 'center'],
    panel: ['/taiki-test/img/panel.jpg', 'linear-gradient(90deg, rgba(4,26,59,.92) 0%, rgba(4,26,59,.76) 55%, rgba(4,26,59,.6) 100%)', 'center'],
    portrait: ['/taiki-test/img/portrait.jpg', 'linear-gradient(90deg, rgba(42,138,172,.94) 0%, rgba(42,138,172,.84) 50%, rgba(42,138,172,.6) 100%)', '70% 30%']
  };
  function isDark(rgb) {
    var m = rgb.match(/\d+(\.\d+)?/g); if (!m) return true;
    return (0.299 * m[0] + 0.587 * m[1] + 0.114 * m[2]) < 140;
  }
  // 冒頭（1つ目の区切り）以外の区切りに、もとの背景を覚えさせてから透明にする
  var secs = [].slice.call(document.querySelectorAll('.page > section')).slice(1).map(function (s) {
    var photo = s.getAttribute('data-photo');
    var color = photo ? (photo === 'portrait' ? 'rgb(42, 138, 172)' : 'rgb(4, 26, 59)') : getComputedStyle(s).backgroundColor;
    return { el: s, photo: photo, color: color, dark: photo ? true : isDark(color) };
  });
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

  function setTheme(o) {
    if (o === current) return;
    current = o;
    stage.style.backgroundColor = o ? o.color : 'rgb(4, 26, 59)';
    Object.keys(layers).forEach(function (k) { layers[k].classList.toggle('on', !!(o && o.photo === k)); });
    var dark = o ? o.dark : true;
    secs.forEach(function (s) { s.el.classList.toggle('dim', s !== o && s.dark !== dark); });
  }

  function update() {
    ticking = false;
    var vh = window.innerHeight, mid = vh * 0.55, act = null;
    secs.forEach(function (o) { if (o.el.getBoundingClientRect().top <= mid) act = o; });
    if (act && act.el.getBoundingClientRect().bottom < mid * 0.2) act = null; // 足もと
    setTheme(act);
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
})();
