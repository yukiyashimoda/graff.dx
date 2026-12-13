/* ONEART 札幌 ギャラリー案：曲がった壁の展示室を歩き、手前に来た原画が作品に変わる。
   展示室は CSS の 3D 変形、原画→作品の移り変わりだけ WebGL（canvas 1枚）。ライブラリなし。
   動きを減らす設定では横に並べるだけ。 */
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

  /* ---------- 原画が作品になる（WebGL のにじみ・canvas は1枚だけ） ----------
     ONEART 本サイトのインク（oneart-test/js/ink.js）のノイズ・紙のむら・乾き際の縁の考え方を、
     2枚の画像の移り変わりに使う。子どもの絵の色が濃い所から、作品の色が水彩のように広がる。
     WebGL が無い・失敗したときは呼び出し側が重ねた画像の入れ替え（クロスフェード）にする。 */
  var Bloom = (function () {
    var VERT = 'attribute vec2 aPos;varying vec2 vUv;void main(){vUv=aPos*0.5+0.5;gl_Position=vec4(aPos,0.0,1.0);}';
    var NOISE = [
      'vec3 mod289(vec3 x){return x-floor(x*(1.0/289.0))*289.0;}',
      'vec2 mod289(vec2 x){return x-floor(x*(1.0/289.0))*289.0;}',
      'vec3 permute(vec3 x){return mod289(((x*34.0)+1.0)*x);}',
      'float snoise(vec2 v){',
      ' const vec4 C=vec4(0.211324865405187,0.366025403784439,-0.577350269189626,0.024390243902439);',
      ' vec2 i=floor(v+dot(v,C.yy));vec2 x0=v-i+dot(i,C.xx);',
      ' vec2 i1=(x0.x>x0.y)?vec2(1.0,0.0):vec2(0.0,1.0);',
      ' vec4 x12=x0.xyxy+C.xxzz;x12.xy-=i1;i=mod289(i);',
      ' vec3 p=permute(permute(i.y+vec3(0.0,i1.y,1.0))+i.x+vec3(0.0,i1.x,1.0));',
      ' vec3 m=max(0.5-vec3(dot(x0,x0),dot(x12.xy,x12.xy),dot(x12.zw,x12.zw)),0.0);',
      ' m=m*m;m=m*m;vec3 x=2.0*fract(p*C.www)-1.0;vec3 h=abs(x)-0.5;vec3 ox=floor(x+0.5);vec3 a0=x-ox;',
      ' m*=1.79284291400159-0.85373472095314*(a0*a0+h*h);',
      ' vec3 g;g.x=a0.x*x0.x+h.x*x0.y;g.yz=a0.yz*x12.xz+h.yz*x12.yw;return 130.0*dot(m,g);}'
    ].join('\n');
    var FRAG = [
      '#ifdef GL_FRAGMENT_PRECISION_HIGH\nprecision highp float;\n#else\nprecision mediump float;\n#endif',
      'varying vec2 vUv;',
      'uniform sampler2D uFrom;uniform sampler2D uTo;uniform float uP;uniform float uSeed;uniform float uAsp;',
      NOISE,
      'vec3 soft(sampler2D t,vec2 uv,float r){vec3 s=texture2D(t,uv).rgb*0.2;',
      ' s+=texture2D(t,uv+vec2(r,0.0)).rgb*0.1;s+=texture2D(t,uv-vec2(r,0.0)).rgb*0.1;',
      ' s+=texture2D(t,uv+vec2(0.0,r*uAsp)).rgb*0.1;s+=texture2D(t,uv-vec2(0.0,r*uAsp)).rgb*0.1;',
      ' s+=texture2D(t,uv+vec2(r,r*uAsp)*0.7).rgb*0.1;s+=texture2D(t,uv-vec2(r,r*uAsp)*0.7).rgb*0.1;',
      ' s+=texture2D(t,uv+vec2(r,-r*uAsp)*0.7).rgb*0.1;s+=texture2D(t,uv-vec2(r,-r*uAsp)*0.7).rgb*0.1;return s;}',
      'void main(){',
      ' vec2 q=vec2(vUv.x*uAsp,vUv.y)+uSeed;',
      ' vec2 warp=vec2(snoise(q*5.0),snoise(q*5.0+9.0))*0.012*(1.0-uP);',   // 濡れた紙の揺らぎ
      ' vec2 uv=vUv+warp;',
      ' vec3 o=texture2D(uFrom,uv).rgb;vec3 a=texture2D(uTo,uv).rgb;',
      ' vec3 ob=soft(uFrom,uv,0.03);vec3 ab=soft(uTo,uv,0.045);',
      ' ab=clamp(mix(vec3(dot(ab,vec3(0.299,0.587,0.114))),ab,1.5)*1.12,0.0,1.0);',   // にじむ色は少し鮮やかに明るく
      // 子どもの絵の「絵の具の量」：白から離れた所ほど多い
      ' float ink=clamp((1.0-min(ob.r,min(ob.g,ob.b)))*1.4,0.0,1.0);',
      ' float cloud=snoise(q*2.2)*0.5+snoise(q*6.0)*0.3+snoise(q*17.0)*0.2;',
      ' float field=clamp(ink*0.55+(cloud*0.5+0.5)*0.45,0.0,1.0);',
      ' float g=uP*1.7;',
      ' float m=smoothstep(1.0-g,1.0-g+0.22,field+snoise(q*40.0)*0.03);',             // 先に広がる色（にじみ）
      ' float d=smoothstep(1.0-g+0.42,1.0-g+0.70,field);',                            // あとから絵が締まる
      ' float rim=m*(1.0-m)*4.0;',                                                    // 乾き際の縁
      ' float grain=snoise(q*160.0)*0.035+snoise(q*60.0)*0.04;',                       // 顔料の粒
      ' vec3 wash=mix(vec3(1.0),ab,clamp(m*(0.82+grain),0.0,1.0));',
      ' vec3 col=o*wash;',
      ' col*=mix(vec3(1.0),ab*ab,rim*0.45);',
      ' col=mix(col,a,d);',
      ' col=mix(col,a,smoothstep(0.88,1.0,uP));',                                     // 最後は作品そのものに
      ' gl_FragColor=vec4(col,1.0);',
      '}'
    ].join('\n');

    var canvas = null, gl = null, prog = null, uni = {}, texF = null, texT = null, failed = false;
    function init() {
      if (gl || failed) return !!gl;
      try {
        canvas = document.createElement('canvas');
        canvas.className = 'piece__gl';
        var at = { alpha: false, antialias: false, depth: false, stencil: false, premultipliedAlpha: false, preserveDrawingBuffer: false };
        gl = canvas.getContext('webgl', at) || canvas.getContext('experimental-webgl', at);
        if (!gl) throw new Error('no webgl');
        var sh = function (type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
        prog = gl.createProgram();
        gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
        gl.bindAttribLocation(prog, 0, 'aPos'); gl.linkProgram(prog);
        if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
        gl.useProgram(prog);
        ['uFrom', 'uTo', 'uP', 'uSeed', 'uAsp'].forEach(function (n) { uni[n] = gl.getUniformLocation(prog, n); });
        var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
        gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
        var mk = function () { var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t; };
        texF = mk(); texT = mk();
        gl.uniform1i(uni.uFrom, 0); gl.uniform1i(uni.uTo, 1);
        canvas.addEventListener('webglcontextlost', function (e) { e.preventDefault(); failed = true; gl = null; if (cur) cur.done(); });
      } catch (e) { failed = true; gl = null; if (window.console) console.warn('[gallery] WebGL off:', e.message); }
      return !!gl;
    }
    var cur = null;   // 今動いている1点
    function stop() {
      if (!cur) return;
      cancelAnimationFrame(cur.raf);
      if (canvas && canvas.parentNode) canvas.parentNode.removeChild(canvas);
      cur = null;
    }
    // host：画像の入れ物（canvas をここに重ねる）。from・to：読み込み済みの img。
    function play(host, from, to, onDone) {
      stop();
      if (!init() || !from.naturalWidth || !to.naturalWidth) return false;
      var w = host.offsetWidth, h = host.offsetHeight;
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      var cw = Math.min(1400, Math.round(Math.min(w, 760) * dpr)), ch = Math.round(cw * h / w);
      canvas.width = cw; canvas.height = ch;
      gl.viewport(0, 0, cw, ch);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      try {
        gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, texF); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, from);
        gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, texT); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, to);
      } catch (e) { return false; }
      gl.uniform1f(uni.uAsp, w / h);
      gl.uniform1f(uni.uSeed, Math.random() * 50);
      host.appendChild(canvas);
      var t0 = 0, DUR = 2600;
      var me = cur = { raf: 0, done: function () { stop(); onDone(); } };
      function frame(t) {
        if (cur !== me) return;
        if (!t0) t0 = t;
        var p = Math.min(1, (t - t0) / DUR);
        gl.uniform1f(uni.uP, 1 - Math.pow(1 - p, 1.6));
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        if (p >= 1) { me.done(); return; }
        me.raf = requestAnimationFrame(frame);
      }
      gl.uniform1f(uni.uP, 0); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      me.raf = requestAnimationFrame(frame);
      return true;
    }
    return { play: play, stop: stop, get busy() { return !!cur; } };
  })();

  /* ---------- 展示室：曲がった壁・床・照明、壁に掛けた作品 ---------- */
  var stage = document.querySelector('.stage');
  var world = stage && stage.querySelector('.world');
  var peek = document.querySelector('.peek');
  var nowEl = document.querySelector('.now');
  var items = [], panels = [];
  var LAPS = 2, PANELS = 60;
  if (world) {
    for (var k = 0; k < PANELS; k++) {          // 壁（細い板をつないで曲面にする）
      var pn = el('div', 'wall'); pn.appendChild(el('i', 'wall__shade'));
      world.appendChild(pn); panels.push({ el: pn, shade: pn.firstChild, a: k * 360 / PANELS });
    }
    for (var lap = 0; lap < LAPS; lap++) WORKS.forEach(function (w, i) {
      var refl = el('div', 'refl');               // 床への映り込み
      refl.innerHTML = '<img src="' + img(w, 'o') + '" alt="" draggable="false">';
      var p = el('div', 'piece');
      p.innerHTML = '<div class="piece__frame"><div class="piece__img">' +
        '<img class="o" src="' + img(w, 'o') + '" alt="原画（「' + w.t + '」のもとになった絵）" draggable="false">' +
        '<img class="a" src="' + img(w, 'a') + '" alt="作品「' + w.t + '」' + w.by + '" draggable="false"></div></div>' +
        '<div class="piece__cap"><span class="piece__tag"><i class="dot"></i><em></em></span><b>' + w.t + '</b><span>' + w.by + '</span></div>';
      world.appendChild(refl); world.appendChild(p);
      var it = { el: p, refl: refl, reflImg: refl.firstChild, w: i, done: null, playing: false,
        box: p.querySelector('.piece__img'), o: p.querySelector('img.o'), a: p.querySelector('img.a'),
        tag: p.querySelector('.piece__tag em'), dot: p.querySelector('.piece__tag .dot') };
      setDone(it, false, true);
      items.push(it);
    });
  }
  function setDone(it, v, instant) {
    if (it.done === v) return;
    it.done = v;
    it.el.classList.toggle('is-instant', !!instant);
    it.el.classList.toggle('is-done', v);
    it.tag.textContent = v ? '作品' : '原画';
    it.dot.className = 'dot dot--' + (v ? 'blue' : 'pink');
    it.reflImg.src = img(WORKS[it.w], v ? 'a' : 'o');
    if (instant) { void it.el.offsetWidth; it.el.classList.remove('is-instant'); }
  }

  var N = items.length, STEP = 360 / Math.max(N, 1), PSTEP = 360 / PANELS;
  var G = {};
  var offset = 0, target = 0, manual = 0, focus = -1, lastInput = 0, dirty = true;
  var rad = Math.PI / 180;

  // カメラは輪の左の壁の近くに立ち、壁にそって前を見る（左の壁が近く、奥へ曲がって遠ざかる）
  function proj(a, R) {
    var x = R * Math.sin(a * rad), z = -R * Math.cos(a * rad);
    var dx = x - G.cx, dz = z - G.cz, c = Math.cos(G.yaw * rad), s = Math.sin(G.yaw * rad);
    return { x: dx * c + dz * s, d: dx * s - dz * c, wx: x, wz: z };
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
    // 目の高さ：上のナビと下の見出しの間の真ん中
    var foot = document.querySelector('.hero__foot .hero__title');
    var navH = phone ? 72 : 84;
    var footTop = foot ? foot.getBoundingClientRect().top - stage.getBoundingClientRect().top : H * 0.7;
    var eye = phone ? navH + (footTop - navH) * 0.44 : tab ? H * 0.36 : H * 0.38;
    G.eye = eye;
    world.style.top = eye + 'px';
    stage.style.setProperty('--eye', eye + 'px');
    var fx = C.fx != null ? C.fx : (phone ? -0.03 : tab ? -0.12 : -0.22);
    var best = 0, bestErr = 1e9, bestD = 0;
    for (var a = -179; a <= 179; a += 0.25) {
      var q = proj(a, G.R);
      if (q.d < G.R * 0.18) continue;
      var err = Math.abs(q.x * G.p / q.d - fx * W) + q.d * 0.002;
      if (err < bestErr) { bestErr = err; best = a; bestD = q.d; }
    }
    G.aF = best;
    var want = W * (C.want || (phone ? 0.86 : tab ? 0.56 : 0.26));
    if (phone) want = Math.min(want, (footTop - navH) * 0.62 / RATIO);   // 縦が短い画面では小さく
    G.pull = C.pull || (phone ? 0.34 : tab ? 0.36 : 0.32);
    want /= 1 + G.pull * 0.9;            // 浮いた時に大きくなる分を引いておく
    G.S = Math.min(want * bestD / G.p, G.R * STEP * rad * (C.gap || 0.72));
    G.floor = G.S * (C.floor || (phone ? 1.0 : 1.05));      // 床：作品の中心からの深さ
    G.top = -G.S * 4;
    G.ph = G.S * (0.852 * RATIO + 0.148);   // 額の高さ（縁 1.4%・白い余白 6%）
    world.style.setProperty('--s', G.S + 'px');
    world.style.setProperty('--lab', ((phone ? 12 : 13) * bestD * (1 - G.pull) / G.p).toFixed(2) + 'px');   // 札の字：手前で 12〜13px に見える大きさ
    items.forEach(function (it) {
      it.el.style.width = G.S + 'px';
      it.refl.style.width = G.S + 'px';
    });
    var pw = 2 * G.R * 1.02 * Math.sin(PSTEP / 2 * rad) + 2;
    // 作品ごとの光：壁の板に焼きこむ（作品5枚ぶんの板で1つの光の輪。毎フレーム描き直さない）
    var per = PANELS / N, spW = pw * per, spH = G.S * 2.1, spY = -G.ph * 0.5 - G.S * 0.55 - G.top;
    panels.forEach(function (pn, k) {
      pn.el.style.width = pw + 'px'; pn.el.style.height = (G.floor - G.top) + 'px';
      var j = ((k + Math.floor(per / 2)) % per);
      pn.el.style.setProperty('--bs', spW + 'px ' + spH + 'px');
      pn.el.style.setProperty('--bp', (-j * (pw - 2) - 1) + 'px ' + spY + 'px');
    });
    G.pw = pw;
    G.phone = phone;
    dirty = true;
  }

  function norm(a) { a = a % 360; if (a > 180) a -= 360; if (a < -180) a += 360; return a; }
  function tf(x, y, z, turn, extra) {
    return 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,' + z.toFixed(1) + 'px) rotateY(' + turn.toFixed(2) + 'deg)' + (extra || '');
  }
  function render() {
    var near0 = G.R * 0.12, i, it, a, q;
    // 壁
    var Rw = G.R * 1.02;
    for (i = 0; i < PANELS; i++) {
      var pn = panels[i];
      a = norm(pn.a + offset);
      q = proj(a, Rw);
      var sx = q.x * G.p / Math.max(q.d, 1);
      if (q.d < G.R * 0.04 || Math.abs(sx) - G.pw * G.p / Math.max(q.d, 1) > G.W * 0.7) { if (!pn.off) { pn.el.style.visibility = 'hidden'; pn.off = 1; } continue; }
      if (pn.off) { pn.el.style.visibility = ''; pn.off = 0; }
      pn.el.style.transform = tf(q.x - G.pw / 2, G.top, G.p - q.d, G.yaw - a);
      // 正面を向いた所は明るく、斜め・遠い所は少し陰る（青みのある灰）
      var vx = G.cx - q.wx, vz = G.cz - q.wz, L = Math.hypot(vx, vz);
      var facing = (-q.wx * vx - q.wz * vz) / (Rw * L);
      var dist = Math.min(1, L / (G.R * 1.9));
      pn.shade.style.opacity = Math.min(0.6, (1 - facing) * 0.6 + dist * 0.32).toFixed(3);
    }
    // 作品
    var best = -1, bestD = 1e9;
    for (i = 0; i < N; i++) { var dd = Math.abs(norm(i * STEP + offset - G.aF)); if (dd < bestD) { bestD = dd; best = i; } }
    var moving = Math.abs(target - offset) > 0.4 || !!drag;
    for (i = 0; i < N; i++) {
      it = items[i]; a = norm(i * STEP + offset);
      var rel = norm(a - G.aF);
      var lift = i === best ? Math.max(0, 1 - bestD / STEP) : 0;
      lift = lift * lift * (3 - 2 * lift);
      var q0 = proj(a, G.R);
      q = { x: q0.x, d: q0.d };
      var kk = 1 - G.pull * lift;                     // 手前の1点は壁を離れ、こちらへ浮いて大きくなる
      q.x *= kk; q.d *= kk;
      var px = q.x * G.p / Math.max(q.d, 1);
      var hide = q.d < near0 * (1 - G.pull * lift) || Math.abs(px) > G.W * 1.2;
      if (hide) {
        if (!it.off) { it.el.style.visibility = it.refl.style.visibility = 'hidden'; it.off = 1; }
        if (it.playing) { Bloom.stop(); it.playing = false; }
        setDone(it, rel < 0, true);
        continue;
      }
      if (it.off) { it.el.style.visibility = it.refl.style.visibility = ''; it.off = 0; }
      var turn = G.yaw - a - 12 * lift;
      var y = -G.ph / 2 - G.S * 0.05 * lift;
      it.el.style.transform = tf(q.x - G.S / 2, y, G.p - q.d, turn);
      // 映り込み：床を鏡にして上下を返す
      var ry = 2 * G.floor - (y + G.ph);
      it.refl.style.transform = tf(q.x - G.S / 2, ry, G.p - q.d, turn, ' scaleY(-1)');
      it.refl.style.opacity = (0.2 * (1 - 0.5 * lift)).toFixed(3);
      var far = Math.max(0, Math.min(1, (q.d - G.R * 0.6) / (G.R * 1.4)));
      var fade = lift > 0 ? 1 : Math.min(1, (q.d - near0) / (G.R * 0.1));
      it.el.style.opacity = Math.max(0, Math.min(1 - far * 0.35, fade)).toFixed(3);
      it.el.classList.toggle('is-focus', i === best && lift > 0.5);
      it.el.classList.toggle('is-far', q.d > G.R * 1.3);
      it.el.classList.toggle('is-past', rel < -STEP * 0.5);
      // 原画 → 作品
      if (i === best && Math.abs(rel) < STEP * 0.5) {
        if (!it.done && !it.playing && lift > 0.85 && !moving && lastInput > 350) startBloom(it);
      } else {
        if (it.playing) { Bloom.stop(); it.playing = false; }
        setDone(it, rel < 0, false);
      }
    }
    if (best !== focus) { focus = best; showNow(); }
  }
  function startBloom(it) {
    it.playing = true;
    var go = function () {
      if (!it.playing) return;
      var ok = !reduce && Bloom.play(it.box, it.o, it.a, function () { it.playing = false; setDone(it, true, true); showNow(); });
      if (!ok) { it.playing = false; setDone(it, true, false); showNow(); }   // WebGL が無い：重ねた画像を入れ替える
    };
    var wait = [it.o, it.a].filter(function (m) { return !m.complete; });
    if (!wait.length) go(); else wait.forEach(function (m) { m.addEventListener('load', function () { if (it.o.complete && it.a.complete) go(); }, { once: true }); });
  }
  function showNow() {
    if (!nowEl || focus < 0) return;
    var it = items[focus], w = WORKS[it.w];
    nowEl.innerHTML = '<span class="label"><i class="dot dot--' + (it.done ? 'blue' : 'pink') + '"></i>' + (it.done ? '作品 ' + pad2(it.w + 1) : '原画') + '</span><b>' + w.t + '</b>' + w.by;
  }
  function snap(v) { return G.aF + Math.round((v - G.aF) / STEP) * STEP; }
  function step(dir) { manual -= dir * STEP; lastInput = 400; manual = snap(manual + base()) - base(); }
  function base() {
    if (hero.getAttribute('data-scroll') !== 'page') return 0;
    var r = hero.getBoundingClientRect(), span = hero.offsetHeight - window.innerHeight;
    var pr = Math.max(0, Math.min(1, -r.top / Math.max(span, 1)));
    return -pr * (N / LAPS) * STEP;
  }
  var t0 = 0;
  function tick(t) {
    var dt = Math.min(64, t - (t0 || t)); t0 = t;
    lastInput += dt;
    var b = base();
    target = b + manual;
    if (lastInput > 260 && !drag) { var s = snap(target); manual += (s - target) * 0.12; target = b + manual; }
    var before = offset;
    offset += (target - offset) * Math.min(1, dt / 120);
    if (dirty || Math.abs(offset - before) > 0.0005 || Math.abs(target - offset) > 0.0005 || (focus >= 0 && !items[focus].done && !items[focus].playing)) { dirty = false; render(); }
    requestAnimationFrame(tick);
  }

  var drag = null;
  if (stage && !reduce) {
    layout();
    var start = (body.getAttribute('data-focus') | 0);   // 最初に手前に来る作品
    manual = offset = G.aF - start * STEP;
    items.forEach(function (it, i) { setDone(it, norm(i * STEP + offset - G.aF) < -STEP * 0.5, true); });
    render();
    lastInput = -500;                                     // 開いてすぐは少し待ってからにじませる
    requestAnimationFrame(tick);
    var rzT = 0;
    window.addEventListener('resize', function () { clearTimeout(rzT); rzT = setTimeout(layout, 80); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(layout);
    window.__gal = { layout: layout, G: G };
    window.__galInfo = function () { return { webgl: !!document.querySelector('.piece__gl'), focus: focus, done: items.map(function (x) { return x.done ? 1 : 0; }).join('') }; };

    if (hero.getAttribute('data-scroll') !== 'page') {
      stage.addEventListener('wheel', function (e) {
        e.preventDefault();
        manual -= (Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX) * 0.06;
        lastInput = 0;
      }, { passive: false });
    } else {
      window.addEventListener('scroll', function () { lastInput = 0; }, { passive: true });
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
        if (p) { var it = items.filter(function (x) { return x.el === p; })[0]; if (it) openWork(it.w, it.box); }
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
