/* ONEART 札幌 ギャラリー案：曲がった壁の展示室を歩き、手前に来た原画が作品に変わる。
   展示室は three.js（WebGL・canvas 1枚）。札も場面の中に描く。動きを減らす設定・WebGL が無いときは横に並べるだけ。
   three.js は CDN から ES module で読む（このファイル自体はふつうの script のまま）。 */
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

  /* ---------- 展示室（three.js / WebGL・canvas は1枚だけ） ----------
     曲がった壁・床の映り込み・作品ごとの暖かい光・額・壁の影・壁に貼った札を、すべて1つの WebGL の場面に描く。
     札も場面の中のテクスチャなので、上に重ねた見出し（HTML）とぶつからない。
     手前に来た1点だけ、額の絵の材質（シェーダー）で原画 → 作品に水彩のにじみで変わる。
     WebGL2 が無い・three.js が読めないときは、横に並べた静止画にする（動きを減らす設定と同じ）。 */
  var THREE_URL = 'https://cdn.jsdelivr.net/npm/three@0.171.0/build/three.module.min.js';
  var stage = document.querySelector('.stage');
  var peek = document.querySelector('.peek');
  var nowEl = document.querySelector('.now');
  var Q = new URLSearchParams(location.search);   // 確認用：?go=2（2つ進める） ?p=0.5（にじみを途中で止める） ?cam=cx,cz,yaw,hfov,fx
  var ready = false, stepFn = null;
  function step(dir) { if (ready && stepFn) stepFn(dir); }
  function fallback(why) {
    if (window.console && why) console.warn('[gallery] WebGL off:', why);
    body.classList.add('no-gl');
    if (stage && stage.querySelector('canvas')) stage.removeChild(stage.querySelector('canvas'));
    ready = false;
  }
  function hasGL2() {
    try { var c = document.createElement('canvas'); return !!c.getContext('webgl2'); } catch (e) { return false; }
  }
  if (stage && !reduce) {
    if (!hasGL2()) fallback('no webgl2');
    else import(THREE_URL).then(function (T) { try { build(T); } catch (e) { fallback(e && e.message); } }, function (e) { fallback('three.js load failed'); });
  }

  /* ---------- にじみ（ONEART 本サイトのインク ink.js のノイズ・紙のむら・乾き際の縁の考え方） ---------- */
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
  var ART_VERT = 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}';
  var ART_FRAG = [
    'varying vec2 vUv;',
    'uniform sampler2D uFrom;uniform sampler2D uTo;uniform float uP;uniform float uSeed;uniform float uAsp;uniform vec3 uLight;',
    NOISE,
    'vec3 soft(sampler2D t,vec2 uv,float r){vec3 s=texture2D(t,uv).rgb*0.2;',
    ' s+=texture2D(t,uv+vec2(r,0.0)).rgb*0.1;s+=texture2D(t,uv-vec2(r,0.0)).rgb*0.1;',
    ' s+=texture2D(t,uv+vec2(0.0,r*uAsp)).rgb*0.1;s+=texture2D(t,uv-vec2(0.0,r*uAsp)).rgb*0.1;',
    ' s+=texture2D(t,uv+vec2(r,r*uAsp)*0.7).rgb*0.1;s+=texture2D(t,uv-vec2(r,r*uAsp)*0.7).rgb*0.1;',
    ' s+=texture2D(t,uv+vec2(r,-r*uAsp)*0.7).rgb*0.1;s+=texture2D(t,uv-vec2(r,-r*uAsp)*0.7).rgb*0.1;return s;}',
    'void main(){',
    ' vec3 col;',
    ' if(uP<=0.0){col=texture2D(uFrom,vUv).rgb;}',
    ' else if(uP>=1.0){col=texture2D(uTo,vUv).rgb;}',
    ' else{',
    '  vec2 q=vec2(vUv.x*uAsp,vUv.y)+uSeed;',
    '  vec2 warp=vec2(snoise(q*5.0),snoise(q*5.0+9.0))*0.012*(1.0-uP);',            // 濡れた紙の揺らぎ
    '  vec2 uv=vUv+warp;',
    '  vec3 o=texture2D(uFrom,uv).rgb;vec3 a=texture2D(uTo,uv).rgb;',
    '  vec3 ob=soft(uFrom,uv,0.03);vec3 ab=soft(uTo,uv,0.045);',
    '  ab=clamp(mix(vec3(dot(ab,vec3(0.299,0.587,0.114))),ab,1.5)*1.12,0.0,1.0);',  // にじむ色は少し鮮やかに明るく
    '  float ink=clamp((1.0-min(ob.r,min(ob.g,ob.b)))*1.4,0.0,1.0);',              // 子どもの絵の「絵の具の量」
    '  float cloud=snoise(q*2.2)*0.5+snoise(q*6.0)*0.3+snoise(q*17.0)*0.2;',
    '  float field=clamp(ink*0.55+(cloud*0.5+0.5)*0.45,0.0,1.0);',
    '  float g=uP*1.7;',
    '  float m=smoothstep(1.0-g,1.0-g+0.22,field+snoise(q*40.0)*0.03);',            // 先に広がる色（にじみ）
    '  float d=smoothstep(1.0-g+0.42,1.0-g+0.70,field);',                           // あとから絵が締まる
    '  float rim=m*(1.0-m)*4.0;',                                                   // 乾き際の縁
    '  float grain=snoise(q*160.0)*0.035+snoise(q*60.0)*0.04;',                      // 顔料の粒
    '  vec3 wash=mix(vec3(1.0),ab,clamp(m*(0.82+grain),0.0,1.0));',
    '  col=o*wash;',
    '  col*=mix(vec3(1.0),ab*ab,rim*0.45);',
    '  col=mix(col,a,d);',
    '  col=mix(col,a,smoothstep(0.88,1.0,uP));',
    ' }',
    ' gl_FragColor=vec4(col*uLight,1.0);',
    '}'
  ].join('\n');

  /* 壁：円筒の内側。上は天井の陰、足もとに幅木と床ぎわの陰。作品ごとの暖かい光の輪をシェーダーで描く */
  var WALL_VERT = 'varying vec3 vL;varying vec3 vW;void main(){vL=position;vec4 w=modelMatrix*vec4(position,1.0);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}';
  var WALL_FRAG = [
    'varying vec3 vL;varying vec3 vW;',
    'uniform float uOff;uniform float uStep;uniform float uR;uniform float uYc;uniform float uSw;uniform float uSh;uniform float uTop;',
    'void main(){',
    ' float a=atan(vL.x,-vL.z);',
    ' float y=vL.y;',
    ' vec3 col=vec3(0.895,0.910,0.928);',                                    // 白に近い、青みのある明るい灰
    ' col=mix(col,vec3(0.835,0.855,0.882),smoothstep(uTop*0.55,uTop,y));',   // 天井ぎわの陰
    ' float d=mod(a-uOff+uStep*0.5,uStep)-uStep*0.5;',
    ' float arc=d*uR;float dy=y-(uYc+0.32);',
    ' float cone=uSw*(1.0+clamp(-dy,0.0,2.0)*0.22);',                         // 光は下へ少し広がる
    ' float spot=exp(-(arc*arc)/(cone*cone)-(dy*dy)/(uSh*uSh));',
    ' float hot=exp(-(arc*arc)/(cone*cone*0.25)-((dy-0.55)*(dy-0.55))/(uSh*uSh*0.18));',
    ' col=mix(col,vec3(1.0,0.986,0.958),clamp(spot*1.05,0.0,1.0));',          // ほんのり暖かい光
    ' col+=vec3(0.02,0.016,0.006)*hot;',
    ' vec2 n=normalize(-vL.xz);vec2 v=normalize(cameraPosition.xz-vW.xz);',
    ' float facing=max(dot(n,v),0.0);',
    ' float dist=smoothstep(1.5,15.0,length(cameraPosition.xz-vW.xz));',
    ' col*=mix(0.9,1.0,facing)*mix(1.0,0.9,dist);',                            // 斜め・遠い所は少し陰る
    ' col*=1.0-0.09*exp(-y/0.22);',                                           // 床ぎわの陰
    ' if(y<0.09){col=vec3(0.80,0.818,0.845)*mix(0.92,1.0,facing);}',             // 幅木
    ' if(y>=0.09&&y<0.098){col*=0.9;}',
    ' gl_FragColor=vec4(col,1.0);',
    '}'
  ].join('\n');
  /* 床：少し透ける明るい灰。下に上下を返した部屋を置いて、やわらかい映り込みにする */
  var FLOOR_VERT = 'varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.0);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}';
  var FLOOR_FRAG = [
    'varying vec3 vW;uniform float uR;uniform float uHz;uniform float uBand;',
    'void main(){',
    ' float near=1.0-smoothstep(0.0,12.0,length(cameraPosition.xz-vW.xz));',
    ' vec3 col=mix(vec3(0.905,0.918,0.934),vec3(0.965,0.972,0.98),near);',
    ' float r=length(vW.xz);',
    ' col*=1.0-0.07*smoothstep(uR-1.2,uR,r);',
    ' float below=uHz-gl_FragCoord.y;',
    ' float a=mix(0.8,0.985,smoothstep(uBand*0.15,uBand,below));',   // 映り込みは壁ぎわの帯だけ（手前ほど床がはっきり）
    ' gl_FragColor=vec4(col,a);',
    '}'
  ].join('\n');

  function build(T) {
    var rad = Math.PI / 180;
    var R = 9;                 // 展示室の輪の半径（m）
    var EYE = 1.5;             // 目の高さ＝作品の中心の高さ
    var WALL_H = 4.4;
    var S = 1.0;               // 額の横幅
    var BORDER = 0.014 * S, MAT = 0.06 * S, DEPTH = 0.035;
    var IW = S - 2 * BORDER - 2 * MAT, IH = IW * RATIO, FH = IH + 2 * BORDER + 2 * MAT;
    var LAPS = 3, N = WORKS.length * LAPS, STEP = 360 / N;
    var LABEL_W = 1.6 * S, LABEL_H = LABEL_W * 0.3, LABEL_GAP = 0.07;
    // 画面の幅ごとのカメラ（cx・cz は輪の半径に対する位置、yaw は右へ向く角度、hfov は横の画角、fx は手前の1点を置く横位置）
    var CFG = {
      sp:  { cx: -0.85, cz: 0.3, yaw: 24, hfov: 66, fx: -0.2, want: 0.55 },
      tab: { cx: -0.6, cz: 0.3, yaw: 30, hfov: 72, fx: -0.12, want: 0.26 },
      pc:  { cx: -0.55, cz: 0.32, yaw: 34, hfov: 80, fx: -0.2, want: 0.16 }
    };
    var urlCam = (Q.get('cam') || '').split(',').map(Number);

    var renderer = new T.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
    renderer.setClearColor(0xE9ECF0, 1);
    var canvas = renderer.domElement;
    canvas.className = 'stage__gl';
    stage.insertBefore(canvas, stage.firstChild);
    canvas.addEventListener('webglcontextlost', function (e) { e.preventDefault(); fallback('context lost'); });

    var scene = new T.Scene();
    var camera = new T.PerspectiveCamera(60, 1, 0.05, 80);
    var room = new T.Group(), mirror = new T.Group();
    mirror.scale.y = -1;      // 床（y=0）で上下を返した部屋＝映り込み
    scene.add(mirror); scene.add(room);

    // 壁・床・天井
    var wallU = { uOff: { value: 0 }, uStep: { value: STEP * rad }, uR: { value: R }, uYc: { value: EYE }, uSw: { value: 0.95 }, uSh: { value: 1.25 }, uTop: { value: WALL_H } };
    var wallMat = new T.ShaderMaterial({ uniforms: wallU, vertexShader: WALL_VERT, fragmentShader: WALL_FRAG, side: T.BackSide });
    var wallGeo = new T.CylinderGeometry(R, R, WALL_H, 192, 1, true);
    wallGeo.translate(0, WALL_H / 2, 0);
    room.add(new T.Mesh(wallGeo, wallMat));
    mirror.add(new T.Mesh(wallGeo, wallMat));
    var floorU = { uR: { value: R }, uHz: { value: 0 }, uBand: { value: 1 } };
    var floor = new T.Mesh(new T.CircleGeometry(R + 0.05, 96), new T.ShaderMaterial({ uniforms: floorU, vertexShader: FLOOR_VERT, fragmentShader: FLOOR_FRAG, transparent: true, depthWrite: false }));
    floor.rotation.x = -Math.PI / 2; floor.renderOrder = 0;
    scene.add(floor);
    var ceil = new T.Mesh(new T.CircleGeometry(R + 0.05, 96), new T.MeshBasicMaterial({ color: 0xD9DEE4 }));
    ceil.rotation.x = Math.PI / 2; ceil.position.y = WALL_H;
    scene.add(ceil);

    // 額の影（壁に落ちるやわらかい影）
    function shadowTex() {
      var c = document.createElement('canvas'); c.width = 256; c.height = 256;
      var x = c.getContext('2d');
      x.shadowColor = 'rgba(20,28,40,1)'; x.shadowBlur = 34; x.shadowOffsetX = 1000;
      x.fillStyle = '#000'; x.fillRect(48 - 1000, 44, 160, 168);
      var t = new T.CanvasTexture(c); return t;
    }
    var shTex = shadowTex();

    // 作品の画像
    var loader = new T.TextureLoader();
    var maxAniso = renderer.capabilities.getMaxAnisotropy();
    var texCache = {}, loaded = {};
    function tex(w, kind) {
      var k = kind + w.n;
      if (!texCache[k]) {
        texCache[k] = loader.load(img(w, kind), function () { loaded[k] = true; dirty = true; });
        texCache[k].anisotropy = Math.min(4, maxAniso);
      }
      return texCache[k];
    }
    function texReady(w) { return loaded['o' + w.n] && loaded['a' + w.n]; }

    // 札（壁に貼った小さな文字）：作品ごとに「原画」「作品」の2枚をテクスチャにする
    var LW = 1024, LH = Math.round(LW * LABEL_H / LABEL_W);
    var labelCache = {};
    function drawLabel(entry, w, done) {
      var x = entry.ctx;
      x.clearRect(0, 0, LW, LH);
      var jp = '"Hiragino Sans","Hiragino Kaku Gothic ProN","Noto Sans JP",sans-serif';
      x.textBaseline = 'alphabetic';
      x.fillStyle = done ? '#2F52FF' : '#FF4FA3';
      x.beginPath(); x.arc(14, 46, 11, 0, Math.PI * 2); x.fill();
      x.fillStyle = '#141414';
      x.font = '700 38px ' + jp; x.fillText(done ? '作品' : '原画', 40, 60);
      x.font = '800 60px ' + jp; x.fillText(w.t, 0, 146);
      x.fillStyle = '#4B5058';
      x.font = '500 42px ' + jp; x.fillText(w.by, 0, 212);
      entry.tex.needsUpdate = true;
    }
    function label(w, done) {
      var k = w.n + (done ? 'a' : 'o');
      if (!labelCache[k]) {
        var c = document.createElement('canvas'); c.width = LW; c.height = LH;
        var t = new T.CanvasTexture(c); t.anisotropy = Math.min(4, maxAniso);
        labelCache[k] = { ctx: c.getContext('2d'), tex: t, w: w, done: done };
        drawLabel(labelCache[k], w, done);
      }
      return labelCache[k].tex;
    }
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () {
      Object.keys(labelCache).forEach(function (k) { var e = labelCache[k]; drawLabel(e, e.w, e.done); });
      dirty = true;
    });

    // 額の部品（形は全作品で共有）
    var gFrame = new T.BoxGeometry(S, FH, DEPTH);
    var gMat = new T.PlaneGeometry(S - 2 * BORDER, FH - 2 * BORDER);
    var gArt = new T.PlaneGeometry(IW, IH);
    var gShadow = new T.PlaneGeometry(S * 1.5, FH * 1.5);
    var gLabel = new T.PlaneGeometry(LABEL_W, LABEL_H);
    var mFrame = new T.MeshBasicMaterial({ color: 0x1C1D20 });
    var items = [], hits = [];
    for (var i = 0; i < N; i++) {
      var w = WORKS[i % WORKS.length];
      var grp = new T.Group();
      var sh = new T.Mesh(gShadow, new T.MeshBasicMaterial({ map: shTex, transparent: true, opacity: 0.34, depthWrite: false }));
      sh.position.set(0.02, -0.07, 0.004); sh.renderOrder = 1;
      var fr = new T.Mesh(gFrame, mFrame); fr.position.z = DEPTH / 2 + 0.01;
      var matU = new T.MeshBasicMaterial({ color: 0xFFFFFF });
      var mt = new T.Mesh(gMat, matU); mt.position.z = DEPTH + 0.0105;
      var artU = { uFrom: { value: tex(w, 'o') }, uTo: { value: tex(w, 'a') }, uP: { value: 0 }, uSeed: { value: Math.random() * 50 }, uAsp: { value: 1 / RATIO }, uLight: { value: new T.Vector3(1, 1, 1) } };
      var art = new T.Mesh(gArt, new T.ShaderMaterial({ uniforms: artU, vertexShader: ART_VERT, fragmentShader: ART_FRAG }));
      art.position.z = DEPTH + 0.012;
      var lbM = new T.MeshBasicMaterial({ map: label(w, false), transparent: true, depthWrite: false });
      var lb = new T.Mesh(gLabel, lbM);
      lb.position.set(-S / 2 + LABEL_W / 2, -FH / 2 - LABEL_GAP - LABEL_H / 2, 0.004); lb.renderOrder = 1;
      grp.add(sh, fr, mt, art, lb);
      room.add(grp);
      var mg = new T.Group();      // 映り込み（額と絵だけ）
      mg.add(fr.clone(), mt.clone(), art.clone());
      mirror.add(mg);
      var it = { i: i, w: i % WORKS.length, grp: grp, mg: mg, art: art, artU: artU, mat: matU, lbM: lbM, done: null, anim: null };
      fr.userData.it = art.userData.it = mt.userData.it = it;
      hits.push(fr, art, mt);
      items.push(it);
    }
    function setDone(it, v) {
      if (it.done === v) return;
      it.done = v; it.anim = null;
      it.artU.uP.value = v ? 1 : 0;
      it.lbM.map = label(WORKS[it.w], v);
      dirty = true;
    }

    var G = {}, offset = 0, target = 0, manual = 0, focus = -1, lastInput = 0, dirty = true, drag = null, visible = true;
    var v3 = new T.Vector3(), camXZ = new T.Vector2();
    function ringPos(a, r, out) { return out.set(r * Math.sin(a * rad), EYE, -r * Math.cos(a * rad)); }
    function toCam(p) { return v3.copy(p).applyMatrix4(camera.matrixWorldInverse); }
    function screenX(p) { var c = toCam(p); return { x: (c.x / -c.z) * G.focal + G.W / 2, d: -c.z }; }

    function layout() {
      var W = stage.clientWidth, H = stage.clientHeight;
      if (!W || !H) return;
      var phone = W < 700, tab = W >= 700 && W < 1200;
      var C = Object.assign({}, phone ? CFG.sp : tab ? CFG.tab : CFG.pc, window.GCFG || {});
      ['cx', 'cz', 'yaw', 'hfov', 'fx', 'want'].forEach(function (k, j) { if (urlCam[j] === urlCam[j] && Q.get('cam')) C[k] = urlCam[j]; });
      G.W = W; G.H = H; G.phone = phone;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, phone ? 1.5 : 2));
      renderer.setSize(W, H, false);
      camera.aspect = W / H;
      var th = Math.tan(C.hfov / 2 * rad);
      camera.fov = 2 * Math.atan(th / camera.aspect) / rad;
      camera.position.set(C.cx * R, EYE, C.cz * R);
      camera.rotation.set(0, -C.yaw * rad, 0);
      camera.updateProjectionMatrix();
      camera.updateMatrixWorld(true);
      camXZ.set(camera.position.x, camera.position.z);
      G.focal = (W / 2) / th;
      // 目の高さ（＝作品の並ぶ線）：上のナビと下の見出しの間
      var navH = phone ? 72 : 84;
      var foot = document.querySelector('.hero__foot .hero__title');
      var sr = stage.getBoundingClientRect();
      var footTop = foot ? foot.getBoundingClientRect().top - sr.top : H * 0.7;
      if (!phone) footTop = Math.min(footTop, H - 40);
      var eye = phone ? navH + (footTop - navH) * 0.42 : navH + (footTop - navH) * 0.45;
      G.eye = eye; G.navH = navH; G.footTop = footTop;
      var dpr = renderer.getPixelRatio();
      floorU.uHz.value = (H - eye) * dpr; floorU.uBand.value = H * 0.2 * dpr;
      var pm = camera.projectionMatrix;
      pm.elements[9] = 2 * eye / H - 1;
      camera.projectionMatrixInverse.copy(pm).invert();
      // 手前の1点を置く角度：その角度の作品が画面の横 fx の位置に来る所
      var best = 0, bestErr = 1e9, bestD = 1, p = new T.Vector3();
      for (var a = -179; a <= 179; a += 0.25) {
        var s = screenX(ringPos(a, R, p));
        if (s.d < 1.2) continue;
        var err = Math.abs(s.x - (0.5 + C.fx) * W);
        if (err < bestErr) { bestErr = err; best = a; bestD = s.d; }
      }
      G.aF = best;
      // 手前の1点の大きさ：画面の横 want ぶん。ただしナビと見出し（の上）に札ごと収まる大きさまで
      var scaleFit = Math.min((footTop - 14 - eye) / (FH / 2 + LABEL_GAP + LABEL_H * 0.78), (eye - navH - 10) / (FH / 2 + 0.06));
      var px = Math.min(C.want * W / S, scaleFit);    // 1m あたりの画面の px
      var kk = Math.max(0.25, Math.min(1, G.focal / (px * bestD)));
      G.pull = 1 - kk;
      dirty = true;
    }

    function norm(a) { a = a % 360; if (a > 180) a -= 360; if (a < -180) a += 360; return a; }
    var P0 = new T.Vector3(), CP = new T.Vector3();
    function render(now) {
      wallU.uOff.value = offset * rad;
      CP.copy(camera.position);
      var best = -1, bestD = 1e9, i, it;
      for (i = 0; i < N; i++) { var dd = Math.abs(norm(i * STEP + offset - G.aF)); if (dd < bestD) { bestD = dd; best = i; } }
      var moving = Math.abs(target - offset) > 0.4 || !!drag;
      for (i = 0; i < N; i++) {
        it = items[i];
        var a = norm(i * STEP + offset), rel = norm(a - G.aF);
        var lift = i === best ? Math.max(0, 1 - bestD / STEP) : 0;
        lift = lift * lift * (3 - 2 * lift);
        ringPos(a, R - 0.002, P0);
        // 手前の1点は壁を離れ、こちらへ浮いて大きくなり、少しこちらを向く
        var k = G.pull * lift;
        it.grp.position.set(P0.x + (CP.x - P0.x) * k, EYE + 0.03 * lift, P0.z + (CP.z - P0.z) * k);
        var face = -a * rad, toCamA = Math.atan2(CP.x - it.grp.position.x, CP.z - it.grp.position.z);
        var dA = Math.atan2(Math.sin(toCamA - face), Math.cos(toCamA - face));
        it.grp.rotation.y = face + dA * 0.14 * lift;
        it.mg.position.copy(it.grp.position); it.mg.rotation.y = it.grp.rotation.y;
        // 札は遠いほど消す（小さすぎて読めない字を出さない）
        var dist = Math.hypot(it.grp.position.x - CP.x, it.grp.position.z - CP.z);
        var lo = Math.max(0, Math.min(1, (13 - dist) / 4));
        if (rel < -STEP * 0.6) lo = Math.min(lo, Math.max(0, 1 + (rel + STEP * 0.6) / (STEP * 0.4)));
        it.lbM.opacity = lo; it.lbM.visible = lo > 0.01;
        // 光：手前の1点はほんのり暖かく明るい
        it.artU.uLight.value.set(1, 0.995 - 0.004 * lift, 0.985 - 0.012 * lift);
        // 原画 → 作品
        if (i === best && Math.abs(rel) < STEP * 0.5) {
          var w = WORKS[it.w];
          if (!it.done && !it.anim && lift > 0.85 && !moving && lastInput > 350 && texReady(w)) { it.anim = { t0: now }; it.artU.uSeed.value = Math.random() * 50; }
          if (it.anim) {
            var p = Math.min(1, (now - it.anim.t0) / 2600);
            if (Q.get('p')) p = Math.min(+Q.get('p'), 1);
            it.artU.uP.value = 1 - Math.pow(1 - p, 1.6);
            if (p >= 1) { it.anim = null; setDone(it, true); showNow(); }
          }
        } else {
          setDone(it, rel < 0);
        }
      }
      if (best !== focus) { focus = best; showNow(); }
      renderer.render(scene, camera);
    }
    function showNow() {
      if (!nowEl || focus < 0) return;
      var it = items[focus], w = WORKS[it.w];
      nowEl.textContent = (it.done ? '作品 ' + pad2(it.w + 1) : '原画') + '　' + w.t + '　' + w.by;
    }
    function snap(v) { return G.aF + Math.round((v - G.aF) / STEP) * STEP; }
    stepFn = function (dir) { manual -= dir * STEP; lastInput = 400; manual = snap(manual + base()) - base(); };
    function base() {
      if (hero.getAttribute('data-scroll') !== 'page') return 0;
      var r = hero.getBoundingClientRect(), span = hero.offsetHeight - window.innerHeight;
      var pr = Math.max(0, Math.min(1, -r.top / Math.max(span, 1)));
      return -pr * WORKS.length * STEP;
    }
    var t0 = 0;
    function tick(t) {
      if (!ready) return;
      var dt = Math.min(64, t - (t0 || t)); t0 = t;
      lastInput += dt;
      var b = base();
      target = b + manual;
      if (lastInput > 260 && !drag) { var s = snap(target); manual += (s - target) * 0.12; target = b + manual; }
      var before = offset;
      offset += (target - offset) * Math.min(1, dt / 120);
      var f = items[focus];
      var busy = f && (f.anim || (!f.done && lastInput < 4000));
      if (visible && (dirty || Math.abs(offset - before) > 0.0005 || Math.abs(target - offset) > 0.0005 || busy)) { dirty = false; render(t); }
      requestAnimationFrame(tick);
    }

    // 押した所の作品（光線で当たりを見る）
    var ray = new T.Raycaster(), ndc = new T.Vector2();
    function pick(cx, cy) {
      var r = canvas.getBoundingClientRect();
      ndc.set((cx - r.left) / r.width * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(ndc, camera);
      var h = ray.intersectObjects(hits, false)[0];
      return h ? h.object.userData.it : null;
    }
    // 開く時の動き：画面に映った絵の四角
    function artRect(it) {
      var r = canvas.getBoundingClientRect(), xs = [], ys = [];
      it.art.updateMatrixWorld(true);
      [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (c) {
        var p = new T.Vector3(c[0] * IW / 2, c[1] * IH / 2, 0).applyMatrix4(it.art.matrixWorld).project(camera);
        xs.push(r.left + (p.x + 1) / 2 * r.width); ys.push(r.top + (1 - p.y) / 2 * r.height);
      });
      var L = Math.min.apply(0, xs), Tp = Math.min.apply(0, ys);
      return { getBoundingClientRect: function () { return { left: L, top: Tp, width: Math.max.apply(0, xs) - L, height: Math.max.apply(0, ys) - Tp }; } };
    }

    layout();
    var start = (body.getAttribute('data-focus') | 0);
    manual = offset = G.aF - start * STEP;
    items.forEach(function (it, i) { setDone(it, norm(i * STEP + offset - G.aF) < -STEP * 0.5); });
    lastInput = -500;                    // 開いてすぐは少し待ってからにじませる
    ready = true;
    var go = +Q.get('go') || 0;
    if (go) { manual -= go * STEP; offset = manual; lastInput = 400; }
    if (Q.get('tap')) setTimeout(function () {   // 確認用：?tap=x,y（画面の点を押したことにする）
      var c = Q.get('tap').split(',').map(Number), o = { clientX: c[0], clientY: c[1], pointerId: 9, bubbles: true };
      stage.dispatchEvent(new PointerEvent('pointerdown', o)); stage.dispatchEvent(new PointerEvent('pointerup', o));
    }, 1500);
    if (+Q.get('sy')) setTimeout(function () { window.scrollTo(0, +Q.get('sy')); }, 300);   // 確認用：スクロールして歩いた所
    requestAnimationFrame(tick);
    var rzT = 0;
    window.addEventListener('resize', function () { clearTimeout(rzT); rzT = setTimeout(layout, 80); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(layout);
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { visible = es[0].isIntersecting; dirty = true; }).observe(stage);
    window.__galInfo = function () { return { webgl: true, focus: focus, work: items[focus] && items[focus].w, done: items.map(function (x) { return x.done ? 1 : 0; }).join(''), uP: items[focus] && items[focus].artU.uP.value, aF: G.aF, pull: G.pull, W: G.W, H: G.H, eye: G.eye, foot: G.footTop, focal: G.focal }; };

    if (Q.get('debug')) setInterval(function () { document.title = JSON.stringify(window.__galInfo()); var d = document.getElementById('gdbg') || document.body.appendChild(Object.assign(document.createElement('pre'), { id: 'gdbg' })); d.style.cssText = 'position:fixed;z-index:99;top:80px;left:0;font-size:10px;background:#fff;margin:0'; d.textContent = document.title; }, 300);
    if (hero.getAttribute('data-scroll') !== 'page') {
      stage.addEventListener('wheel', function (e) {
        e.preventDefault();
        manual -= (Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX) * 0.04;
        lastInput = 0;
      }, { passive: false });
    } else {
      window.addEventListener('scroll', function () { lastInput = 0; }, { passive: true });
    }
    stage.addEventListener('pointerdown', function (e) {
      drag = { x: e.clientX, m: manual, moved: 0 };
      try { stage.setPointerCapture(e.pointerId); } catch (er) {}
    });
    stage.addEventListener('pointermove', function (e) {
      if (drag) {
        var dx = e.clientX - drag.x; drag.moved = Math.max(drag.moved, Math.abs(dx));
        if (drag.moved > 6) { stage.classList.add('is-drag'); manual = drag.m + dx * (G.phone ? 0.07 : 0.035); lastInput = 0; }
        if (peek) peek.classList.remove('is-on');
        return;
      }
      if (!peek || !window.matchMedia('(hover: hover)').matches) return;
      var it = pick(e.clientX, e.clientY);
      peek.classList.toggle('is-on', !!it);
      stage.style.cursor = it ? 'pointer' : '';
      if (it) { var r = stage.getBoundingClientRect(); peek.style.left = (e.clientX - r.left) + 'px'; peek.style.top = (e.clientY - r.top - 34) + 'px'; }
    });
    stage.addEventListener('pointerup', function (e) {
      if (!drag) return;
      var d = drag; drag = null; stage.classList.remove('is-drag'); lastInput = 0;
      if (d.moved <= 6) { var it = pick(e.clientX, e.clientY); if (it) openWork(it.w, artRect(it)); }
    });
    stage.addEventListener('pointercancel', function () { drag = null; stage.classList.remove('is-drag'); });
    stage.addEventListener('pointerleave', function () { if (peek) peek.classList.remove('is-on'); });
  }
  document.querySelectorAll('[data-step]').forEach(function (b) { b.addEventListener('click', function () { step(+b.getAttribute('data-step')); }); });

  /* ---------- 板ごとの最初の状態（data-start） ---------- */
  var st = body.getAttribute('data-start') || '';
  if (st === 'list' || Q.get('view') === 'list') setView('list');
  else setView('gallery');
  if (st.indexOf('open:') === 0) { var k = +st.split(':')[1]; openIdx = k; fillOpen(k); openEl.classList.add('is-on'); }
})();
