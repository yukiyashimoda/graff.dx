/* ONEART 札幌 ギャラリー案：曲がった壁に原画と作品を掛け、前を歩いて通りすぎる。
   CSS の 3D 変形だけで作る（ライブラリなし）。動きを減らす設定では横に並べるだけ。 */
(function () {
  var A = (document.currentScript && document.currentScript.src) ? document.currentScript.src.replace(/gallery\.js.*$/, '') : '../assets/';
  var WORKS = [
    { t: '重ねた出来事が色になる', by: 'けみ芥見', n: 1 },
    { t: 'カラフルモンスター', by: 'けみ芥見', n: 2 },
    { t: '悠久龍', by: '彫師 美漸', n: 3 },
    { t: '個性たちの交響曲', by: 'Annco Miura', n: 4 },
    { t: '気まぐれダリア', by: 'chiki', n: 5 },
    { t: 'フォトン', by: '西田ニコラ', n: 6 }
  ];
  var DOTS = ['pink', 'yellow', 'blue'];
  var RATIO = 989 / 1400;
  function img(w, kind) { return A + 'works/' + kind + w.n + '.jpg'; }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  var ARROW_L = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M15 5l-7 7 7 7"/></svg>';
  var ARROW_R = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M9 5l7 7-7 7"/></svg>';

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hero = document.querySelector('.hero');
  var body = document.body;

  /* ---------- 作品を開いたところ ---------- */
  var openEl = el('div', 'open'); openEl.setAttribute('role', 'dialog'); openEl.setAttribute('aria-modal', 'true'); openEl.setAttribute('aria-label', '作品');
  openEl.innerHTML =
    '<div class="open__bar"><span class="open__count"></span><div class="open__nav">' +
    '<button class="arrow" data-o="prev" aria-label="前の作品">' + ARROW_L + '</button>' +
    '<button class="arrow" data-o="next" aria-label="次の作品">' + ARROW_R + '</button>' +
    '<button class="close" data-o="close">閉じる<kbd>ESC</kbd></button></div></div>' +
    '<div class="open__inner"><div class="open__art"><img alt=""></div>' +
    '<div class="open__side"><div><span class="label"><i class="dot"></i>作品</span><h2 class="open__title"></h2><p class="open__artist"></p></div>' +
    '<div class="open__orig"><img alt=""><div><span class="label"><i class="dot dot--pink"></i>原画</span><p class="open__artist" style="margin-top:6px">子どもたちが描いた絵</p></div></div></div></div>';
  document.body.appendChild(openEl);
  var openIdx = -1;
  function fillOpen(i) {
    var w = WORKS[i];
    openEl.querySelector('.open__count').textContent = pad2(i + 1) + ' / ' + pad2(WORKS.length);
    var a = openEl.querySelector('.open__art img'); a.src = img(w, 'a'); a.alt = '作品「' + w.t + '」' + w.by;
    var o = openEl.querySelector('.open__orig img'); o.src = img(w, 'o'); o.alt = '「' + w.t + '」のもとになった原画';
    openEl.querySelector('.open__title').textContent = w.t;
    openEl.querySelector('.open__side .open__artist').textContent = w.by;
    openEl.querySelector('.open__side .dot').className = 'dot dot--' + DOTS[i % 3];
  }
  function openWork(i, fromImg) {
    openIdx = i; fillOpen(i);
    openEl.classList.add('is-on');
    document.documentElement.style.overflow = 'hidden';
    if (reduce || !fromImg || !openEl.animate) return;
    var target = openEl.querySelector('.open__art img');
    var go = function () {
      var f = fromImg.getBoundingClientRect(), t = target.getBoundingClientRect();
      if (!t.width) return;
      var sx = f.width / t.width, dx = f.left - t.left, dy = f.top - t.top;
      target.animate([{ transform: 'translate(' + dx + 'px,' + dy + 'px) scale(' + sx + ')', transformOrigin: '0 0' },
                      { transform: 'none', transformOrigin: '0 0' }], { duration: 560, easing: 'cubic-bezier(.2,.8,.2,1)' });
      openEl.animate([{ backgroundColor: 'rgba(255,255,255,0)' }, { backgroundColor: 'rgba(255,255,255,1)' }], { duration: 360 });
      openEl.querySelectorAll('.open__side, .open__bar').forEach(function (n) { n.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: 220, fill: 'backwards' }); });
    };
    if (target.complete) go(); else target.onload = function () { target.onload = null; go(); };
  }
  function closeWork() {
    if (openIdx < 0) return;
    openIdx = -1;
    var done = function () { openEl.classList.remove('is-on'); document.documentElement.style.overflow = ''; };
    if (reduce || !openEl.animate) return done();
    openEl.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220 }).onfinish = done;
  }
  openEl.addEventListener('click', function (e) {
    var b = e.target.closest('[data-o]');
    if (b) { var k = b.getAttribute('data-o'); if (k === 'close') closeWork(); else { var n = (openIdx + (k === 'next' ? 1 : -1) + WORKS.length) % WORKS.length; openIdx = n; fillOpen(n); } return; }
    if (!e.target.closest('img, .open__side')) closeWork();   // 何もない所を押すと戻る
  });

  /* ---------- 一覧 ---------- */
  var grid = document.querySelector('.grid');
  if (grid) WORKS.forEach(function (w, i) {
    var li = el('li', 'card');
    li.innerHTML = '<div class="card__img"><img class="a" src="' + img(w, 'a') + '" alt="作品「' + w.t + '」"><img class="o" src="' + img(w, 'o') + '" alt="原画"></div>' +
      '<div class="card__meta"><span class="label"><i class="dot dot--' + DOTS[i % 3] + '"></i>' + pad2(i + 1) + '</span><b>' + w.t + '</b><span>' + w.by + '</span></div>';
    li.tabIndex = 0;
    li.addEventListener('click', function () { openWork(i, li.querySelector('img.a')); });
    li.addEventListener('keydown', function (e) { if (e.key === 'Enter') openWork(i, li.querySelector('img.a')); });
    grid.appendChild(li);
  });
  function setView(v) {
    body.classList.toggle('is-list', v === 'list');
    document.querySelectorAll('[data-view]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-view') === v)); });
  }
  document.querySelectorAll('[data-view]').forEach(function (b) { b.addEventListener('click', function () { setView(b.getAttribute('data-view')); }); });
  var enter = document.querySelector('[data-enter]');
  if (enter) enter.addEventListener('click', function (e) { e.preventDefault(); setView('list'); window.scrollTo(0, 0); });

  document.addEventListener('keydown', function (e) {
    if (openIdx >= 0) {
      if (e.key === 'Escape') closeWork();
      else if (e.key === 'ArrowRight') { openIdx = (openIdx + 1) % WORKS.length; fillOpen(openIdx); }
      else if (e.key === 'ArrowLeft') { openIdx = (openIdx + WORKS.length - 1) % WORKS.length; fillOpen(openIdx); }
      return;
    }
    if (!stage || body.classList.contains('is-list')) return;
    if (e.key === 'ArrowRight') step(1); else if (e.key === 'ArrowLeft') step(-1);
  });

  /* ---------- 動きを減らす設定：横に並べる ---------- */
  var row = document.querySelector('.row');
  if (row) WORKS.forEach(function (w, i) {
    var b = el('button', '', '<img src="' + img(w, 'a') + '" alt="作品「' + w.t + '」"><span><b>' + w.t + '</b>　' + w.by + '</span>');
    b.addEventListener('click', function () { openWork(i, null); });
    row.appendChild(b);
  });

  /* ---------- 曲がった壁 ---------- */
  var stage = document.querySelector('.stage');
  var world = stage && stage.querySelector('.world');
  var peek = document.querySelector('.peek');
  var nowEl = document.querySelector('.now');
  var items = [];
  if (world) {
    for (var lap = 0; lap < 2; lap++) WORKS.forEach(function (w, i) {
      ['o', 'a'].forEach(function (kind) {
        var p = el('div', 'piece ' + (kind === 'o' ? 'is-orig' : 'is-art'));
        p.innerHTML = '<div class="piece__frame"><img src="' + img(w, kind) + '" alt="' + (kind === 'o' ? '原画' : '作品「' + w.t + '」') + '" draggable="false"></div>' +
          '<div class="piece__cap">' + (kind === 'o'
            ? '<span class="piece__tag"><i class="dot dot--pink"></i>ORIGINAL 原画</span>'
            : '<b>' + w.t + '</b><span>' + w.by + '</span>') + '</div>';
        world.appendChild(p);
        items.push({ el: p, w: i, kind: kind });
      });
    });
  }
  var N = items.length, STEP = 360 / Math.max(N, 1);
  var G = {};             // 寸法
  var offset = 0, target = 0, manual = 0, focus = -1, lastInput = 0;
  var rad = Math.PI / 180;

  // カメラは輪の左の壁の近くに立ち、壁にそって前を見る（左の壁が近く、奥へ曲がって遠ざかる）
  function proj(a, R) {
    var x = R * Math.sin(a * rad), z = -R * Math.cos(a * rad);
    var dx = x - G.cx, dz = z - G.cz, c = Math.cos(G.yaw * rad), s = Math.sin(G.yaw * rad);
    return { x: dx * c + dz * s, d: dx * s - dz * c };
  }
  function layout() {
    var W = stage.clientWidth, H = stage.clientHeight;
    var phone = W < 700, tab = W >= 700 && W < 1200;
    G.W = W; G.H = H;
    var C = window.GCFG || {};
    G.R = W * (C.R || (phone ? 4 : tab ? 2.8 : 1.15));
    G.cx = -G.R * (C.cx != null ? C.cx : (phone ? 0.85 : tab ? 0.82 : 0.62));
    G.cz = G.R * (C.cz != null ? C.cz : 0.1);
    G.yaw = C.yaw != null ? C.yaw : (phone || tab ? 14 : 16);
    G.p = W * (C.p || (phone ? 0.9 : tab ? 0.75 : 0.5));
    stage.style.setProperty('--p', G.p + 'px');
    // いちばん手前に浮かせる位置：画面の左寄り（スマホは中央寄り）
    var fx = C.fx != null ? C.fx : (phone ? -0.04 : tab ? -0.12 : -0.22);
    var best = 0, bestErr = 1e9, bestD = 0;
    for (var a = -179; a <= 179; a += 0.25) {
      var q = proj(a, G.R);
      if (q.d < G.R * 0.18) continue;
      var err = Math.abs(q.x * G.p / q.d - fx * W) + q.d * 0.002;   // 近い方を選ぶ
      if (err < bestErr) { bestErr = err; best = a; bestD = q.d; }
    }
    G.aF = best;
    var want = W * (C.want || (phone ? 0.62 : tab ? 0.48 : 0.25));     // 手前の作品の見た目の幅
    G.S = Math.min(want * bestD / G.p, G.R * STEP * rad * (C.gap || (phone || tab ? 0.8 : 0.76)));   // 隣と重ならない大きさまで
    items.forEach(function (it) {
      var w = it.kind === 'o' ? G.S * 0.72 : G.S;
      it.wpx = w; it.hpx = w * RATIO * 1.08;
      it.el.style.width = w + 'px';
    });
    G.phone = phone;
    G.pull = C.pull || (phone ? 0.45 : tab ? 0.4 : 0.36);
  }

  function norm(a) { a = a % 360; if (a > 180) a -= 360; if (a < -180) a += 360; return a; }
  function render() {
    var best = -1, bestD = 1e9;
    for (var i = 0; i < N; i++) { var d = Math.abs(norm(i * STEP + offset - G.aF)); if (d < bestD) { bestD = d; best = i; } }
    var near0 = G.R * 0.12;
    for (i = 0; i < N; i++) {
      var it = items[i], a = norm(i * STEP + offset);
      var lift = i === best ? Math.max(0, 1 - bestD / STEP) : 0;
      lift = lift * lift * (3 - 2 * lift);
      var q = proj(a, G.R);
      var k = 1 - (G.pull || 0.4) * lift;                // 手前の1点は壁を離れ、こちらへ浮いて大きくなる
      q.x *= k; q.d *= k;
      var sx = q.x * G.p / Math.max(q.d, 1);
      if (q.d < near0 * (1 - G.pull * lift) || Math.abs(sx) > G.W * 1.2) { it.el.style.visibility = 'hidden'; continue; }
      it.el.style.visibility = '';
      var turn = G.yaw - a - 14 * lift;                  // 浮いた1点は少しこちらへ向く
      var s = 1;
      var y = -it.hpx / 2 + (it.kind === 'o' ? G.S * 0.05 : 0) - G.S * 0.06 * lift;
      it.el.style.transform = 'translate3d(' + (q.x - it.wpx / 2).toFixed(1) + 'px,' + y.toFixed(1) + 'px,' + (G.p - q.d).toFixed(1) + 'px) rotateY(' + turn.toFixed(2) + 'deg) scale(' + s.toFixed(3) + ')';
      var far = Math.max(0, Math.min(1, (q.d - G.R * 0.6) / (G.R * 1.4)));
      var o = 1 - far * 0.4;
      var fade = lift > 0 ? 1 : (q.d - near0) / (G.R * 0.1);
      it.el.style.opacity = Math.max(0, Math.min(o, fade)).toFixed(3);
      it.el.classList.toggle('is-focus', i === best && lift > 0.5);
      var cap = it.el.querySelector('.piece__cap');
      cap.style.opacity = G.phone ? 0 : (q.d > G.R * 1.3 ? 0 : 1);
    }
    if (best !== focus) { focus = best; showNow(); }
  }
  function showNow() {
    if (!nowEl || focus < 0) return;
    var it = items[focus], w = WORKS[it.w];
    nowEl.innerHTML = it.kind === 'o'
      ? '<span class="label"><i class="dot dot--pink"></i>原画</span><b>「' + w.t + '」のもとになった絵</b>'
      : '<span class="label"><i class="dot dot--' + DOTS[it.w % 3] + '"></i>作品 ' + pad2(it.w + 1) + '</span><b>' + w.t + '</b>' + w.by;
  }
  function snap(v) { return G.aF + Math.round((v - G.aF) / STEP) * STEP; }
  function step(dir) { manual -= dir * STEP; lastInput = 0; manual = snap(manual + base()) - base(); }
  function base() {
    if (hero.getAttribute('data-scroll') !== 'page') return 0;
    var r = hero.getBoundingClientRect(), span = hero.offsetHeight - window.innerHeight;
    var pr = Math.max(0, Math.min(1, -r.top / Math.max(span, 1)));
    return -pr * (N / 2) * STEP;
  }
  var t0 = 0;
  function tick(t) {
    var dt = Math.min(64, t - (t0 || t)); t0 = t;
    lastInput += dt;
    var b = base();
    target = b + manual;
    if (lastInput > 260 && !drag) { var s = snap(target); manual += (s - target) * 0.12; target = b + manual; }
    offset += (target - offset) * Math.min(1, dt / 120);
    render();
    requestAnimationFrame(tick);
  }

  var drag = null;
  if (stage && !reduce) {
    layout();
    var start = (body.getAttribute('data-focus') | 0) * 2 + 1;   // 最初に手前に来る作品
    manual = offset = G.aF - start * STEP;
    render();
    requestAnimationFrame(tick);
    window.addEventListener('resize', function () { layout(); });
    window.__gal = { layout: layout, G: G };

    if (hero.getAttribute('data-scroll') !== 'page') {
      stage.addEventListener('wheel', function (e) {
        e.preventDefault();
        manual -= (Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX) * 0.06;
        lastInput = 0;
      }, { passive: false });
    }
    stage.addEventListener('pointerdown', function (e) {
      drag = { x: e.clientX, m: manual, moved: 0, id: e.pointerId, piece: e.target.closest('.piece') };
      stage.setPointerCapture(e.pointerId);
    });
    stage.addEventListener('pointermove', function (e) {
      if (drag) {
        var dx = e.clientX - drag.x; drag.moved = Math.max(drag.moved, Math.abs(dx));
        if (drag.moved > 6) { stage.classList.add('is-drag'); manual = drag.m + dx * (G.phone ? 0.09 : 0.05); lastInput = 0; }
        if (peek) peek.classList.remove('is-on');
        return;
      }
      if (!peek || !window.matchMedia('(hover: hover)').matches) return;
      var p = e.target.closest('.piece');
      peek.classList.toggle('is-on', !!p);
      if (p) { var r = stage.getBoundingClientRect(); peek.style.left = (e.clientX - r.left) + 'px'; peek.style.top = (e.clientY - r.top - 34) + 'px'; }
    });
    function up(e) {
      if (!drag) return;
      var d = drag; drag = null; stage.classList.remove('is-drag'); lastInput = 0;
      if (d.moved <= 6) {
        var p = d.piece || (document.elementFromPoint(e.clientX, e.clientY) || stage).closest('.piece');
        if (p) { var it = items.filter(function (x) { return x.el === p; })[0]; if (it) openWork(it.w, p.querySelector('img')); }
      }
    }
    stage.addEventListener('pointerup', up);
    stage.addEventListener('pointercancel', function () { drag = null; stage.classList.remove('is-drag'); });
    stage.addEventListener('pointerleave', function () { if (peek) peek.classList.remove('is-on'); });
    document.querySelectorAll('[data-step]').forEach(function (b) { b.addEventListener('click', function () { step(+b.getAttribute('data-step')); }); });
  }

  /* ---------- 板ごとの最初の状態（data-start） ---------- */
  var st = body.getAttribute('data-start') || '';
  if (st === 'list') setView('list');
  else setView('gallery');
  if (st.indexOf('open:') === 0) { var k = +st.split(':')[1]; openIdx = k; fillOpen(k); openEl.classList.add('is-on'); }
})();
