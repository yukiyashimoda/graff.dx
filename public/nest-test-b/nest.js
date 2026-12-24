// 審査用サイトの頭：金属の帯を編んだ「巣」の玉と三角の網の地平（2026-12-25）
// スクロールで 1 頭 → 2 帯がほどけて空間へ広がる → 3 白に反転 → 4 できること。
// ?p=0〜1 でその場面に止める（板を撮るため）。?still・動きを減らす設定のときは頭の絵1枚だけ描く。
import * as THREE from 'three';
import { EffectComposer } from './vendor/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from './vendor/jsm/postprocessing/RenderPass.js';
import { ShaderPass } from './vendor/jsm/postprocessing/ShaderPass.js';
import { OutputPass } from './vendor/jsm/postprocessing/OutputPass.js';

const story = document.getElementById('story');
const cv = document.getElementById('gl');
const q = new URLSearchParams(location.search);
const fixed = q.has('p') ? Math.min(1, Math.max(0, parseFloat(q.get('p')) || 0)) : null;
const still = fixed === null && !document.documentElement.classList.contains('js');
if (still) story.classList.add('still');

let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, preserveDrawingBuffer: fixed !== null }); }
catch (e) { story.classList.add('still', 'nogl'); throw e; }   // 描けない端末では文字だけ出す
const wideDpr = Math.min(2, devicePixelRatio || 1);
renderer.setPixelRatio(innerWidth < 900 ? Math.min(1.5, wideDpr) : wideDpr);
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.1;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 200);

let seed = 11; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const ease = t => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t);
const seg = (p, a, b) => ease((p - a) / (b - a));

// ---- 写りこむ周り：灰色の部屋に白い光の帯 ----
const envScene = new THREE.Scene(); envScene.background = new THREE.Color(0x3c3c41);
{ const L = (w, h, x, y, z, ry, rx, c) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide })); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); envScene.add(m); };
  L(14, 2.4, 0, 6, -3, 0, 0.7, 0xffffff); L(2.4, 10, -7, 1, 0, Math.PI / 2, 0, 0xe8e8ec); L(3, 8, 7, 0, -2, -Math.PI / 2, 0, 0xb4b4ba); L(6, 1.2, 0, 2, 7, Math.PI, 0, 0xffffff);
  L(16, 16, 0, -5, 0, 0, -Math.PI / 2, 0x0e0e10); L(16, 3, 0, 0, -8, 0, 0, 0x76767c); }
const pm = new THREE.PMREMGenerator(renderer);
scene.environment = pm.fromScene(envScene, 0.02).texture;

// ---- 巣：金属の帯6本を正二十面体の軸に沿って編む（すき間が三角と五角になる） ----
const mat = new THREE.MeshPhysicalMaterial({ color: 0xc9ccd1, metalness: 1, roughness: 0.14, clearcoat: 0.6, clearcoatRoughness: 0.15, side: THREE.DoubleSide });
const nest = new THREE.Group(); scene.add(nest);
const phi = (1 + Math.sqrt(5)) / 2;
const axes = [[0, 1, phi], [0, -1, phi], [1, phi, 0], [-1, phi, 0], [phi, 0, 1], [-phi, 0, 1]].map(v => new THREE.Vector3(...v).normalize());
const frames = axes.map(ax => { const e1 = new THREE.Vector3(1, 0, 0); if (Math.abs(ax.x) > .9) e1.set(0, 1, 0); const a1 = new THREE.Vector3().crossVectors(ax, e1).normalize(); return { a1, a2: new THREE.Vector3().crossVectors(ax, a1) }; });
// 交点ごとに上下を決める（向きつきの接線の外積で決めるので、交わる2本で必ず逆になる）
const tang = (i, P) => { const { a1, a2 } = frames[i]; const t = Math.atan2(P.dot(a2), P.dot(a1)); return { t, T: a1.clone().multiplyScalar(-Math.sin(t)).addScaledVector(a2, Math.cos(t)) }; };
const crossings = axes.map(() => []);
for (let i = 0; i < axes.length; i++) for (let j = i + 1; j < axes.length; j++) {
  const P0 = new THREE.Vector3().crossVectors(axes[i], axes[j]).normalize();
  for (const P of [P0, P0.clone().negate()]) { const A = tang(i, P), B = tang(j, P); const sg = new THREE.Vector3().crossVectors(A.T, B.T).dot(P) > 0 ? 1 : -1; crossings[i].push([A.t, sg]); crossings[j].push([B.t, -sg]); }
}
const weave = (i, t) => { let h = 0; for (const [tc, sg] of crossings[i]) { const d = Math.atan2(Math.sin(t - tc), Math.cos(t - tc)); h += sg * Math.exp(-(d * d) / 0.06); } return h; };
const strands = axes.map((ax, i) => ({ ax, i, out: 1.8 + rnd() * 3.2, tilt: (rnd() - .5) * 1.2, spin: (rnd() - .5) * 2, mesh: null }));
const N = 360;
function ribbon(s, u, g) {   // u：ほどける度合い。0＝編まれた玉、1＝大きな輪になって空間へ広がる
  const W = 0.2 * (1 - u * 0.4), T = 0.03, R = 1 + u * s.out;
  const { a1, a2 } = frames[s.i];
  const qt = new THREE.Quaternion().setFromAxisAngle(a1, s.tilt * u), b = s.ax.clone().applyQuaternion(qt);
  const pos = g.attributes.position.array, nor = g.attributes.normal.array; const c = new THREE.Vector3(), n = new THREE.Vector3();
  for (let j = 0; j <= N; j++) {
    const t = j / N * Math.PI * 2, rr = R * (1 + 0.1 * weave(s.i, t) * (1 - u));
    c.set(0, 0, 0).addScaledVector(a1, Math.cos(t + s.spin * u) * rr).addScaledVector(a2, Math.sin(t + s.spin * u) * rr).applyQuaternion(qt);
    n.copy(c).normalize();
    // 表（外向き）と裏（内向き）を別の面にして、向きをはっきり持たせる
    const k = j * 12; let m = 0;
    for (const [bw, nt, sg] of [[-W, T, 1], [W, T, 1], [-W, -T, -1], [W, -T, -1]]) {
      pos[k + m] = c.x + b.x * bw + n.x * nt; pos[k + m + 1] = c.y + b.y * bw + n.y * nt; pos[k + m + 2] = c.z + b.z * bw + n.z * nt;
      nor[k + m] = n.x * sg; nor[k + m + 1] = n.y * sg; nor[k + m + 2] = n.z * sg; m += 3;
    }
  }
  g.attributes.position.needsUpdate = true; g.attributes.normal.needsUpdate = true; g.computeBoundingSphere();
}
for (const s of strands) {
  const g = new THREE.BufferGeometry(), idx = [];
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array((N + 1) * 12), 3));
  g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array((N + 1) * 12), 3));
  for (let j = 0; j < N; j++) { const k = j * 4; idx.push(k, k + 1, k + 4, k + 1, k + 5, k + 4, k + 2, k + 6, k + 3, k + 3, k + 6, k + 7); }
  g.setIndex(idx); s.mesh = new THREE.Mesh(g, mat); s.mesh.frustumCulled = false; nest.add(s.mesh);
}
let lastU = -1;
const buildNest = u => { if (Math.abs(u - lastU) < 0.002) return; lastU = u; for (const s of strands) ribbon(s, u, s.mesh.geometry); };

// ---- 三角の網の地平：形は描くときに頂点ごとに計算する ----
const plane = new THREE.PlaneGeometry(70, 70, 90, 90); plane.rotateX(-Math.PI / 2);
const groundMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false,
  uniforms: { time: { value: 0 }, spread: { value: 0 }, far: { value: 34 } },
  vertexShader: `uniform float time,spread;varying float vD;void main(){vec3 p=position;float d=length(p.xz);
    p.y=(sin(p.x*.28+time*.3)*cos(p.z*.22-time*.2)*.9+sin(d*.35-time*.6)*.5)*(.35+spread*.9)-max(0.,6.-d)*.12*(1.-spread);
    vec4 mv=modelViewMatrix*vec4(p,1.);vD=-mv.z;gl_Position=projectionMatrix*mv;}`,
  fragmentShader: `uniform float far;varying float vD;void main(){float a=.22*(1.-smoothstep(6.,far,vD));gl_FragColor=vec4(vec3(1.),a);}` });
const ground = new THREE.LineSegments(new THREE.WireframeGeometry(plane), groundMat); plane.dispose(); scene.add(ground);

// ---- 色ずれ（縁ほど強い）・反転・粒 ----
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const fx = new ShaderPass({ uniforms: { tDiffuse: { value: null }, amt: { value: 0.001 }, time: { value: 0 }, inv: { value: 0 } },
  vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `uniform sampler2D tDiffuse;uniform float amt,time,inv;varying vec2 vUv;
  float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
  void main(){vec2 c=vUv-.5;float e=dot(c,c)*4.;vec2 o=c*amt*(1.+e*1.5);
  vec3 col=vec3(texture2D(tDiffuse,vUv+o).r,texture2D(tDiffuse,vUv).g,texture2D(tDiffuse,vUv-o).b);
  col=mix(col,1.-col,inv);col+=(h(vUv*1000.+time)-.5)*.035;gl_FragColor=vec4(col,1.);}` });
composer.addPass(fx); composer.addPass(new OutputPass());

const pin = story.querySelector('.pin');
let wide = true, halfH = 1, mob = 1;
function size() {
  const w = pin.clientWidth, h = pin.clientHeight; renderer.setSize(w, h, false); composer.setSize(w, h);
  camera.aspect = w / h; camera.updateProjectionMatrix();
  wide = w > 900; mob = wide ? 1 : 1.95 * Math.sqrt(0.462 / Math.min(w / h, 0.9)); halfH = 0.306 * 4.6 * mob;
  if (fixed !== null || still) draw(performance.now());
}

const caps = [...story.querySelectorAll('.cap')];
const bar = story.querySelector('.bar b');
const progress = () => { if (fixed !== null) return fixed; if (still) return 0; const r = story.getBoundingClientRect(), L = story.offsetHeight - innerHeight; return L > 0 ? Math.min(1, Math.max(0, -r.top / L)) : 0; };
let sp = progress(); const t0 = performance.now();
function draw(now) {
  const time = fixed !== null || still ? 2 : (now - t0) / 1000;
  const tp = progress(); sp += (tp - sp) * (fixed !== null || still ? 1 : 0.08); const p = sp;
  const unravel = seg(p, 0.18, 0.42) * (1 - seg(p, 0.62, 0.82));
  const inv = seg(p, 0.50, 0.54) * (1 - seg(p, 0.68, 0.72));
  const late = seg(p, 0.72, 0.8);
  buildNest(unravel);
  groundMat.uniforms.time.value = time; groundMat.uniforms.spread.value = seg(p, 0.15, 0.45); groundMat.uniforms.far.value = 34 + unravel * 20;
  nest.position.set(wide ? 1.25 + unravel * 0.6 + late * 0.45 : 0, wide ? 0.05 : halfH * 0.35 + late * halfH * 0.25, -unravel * 2.5);
  nest.scale.setScalar(1 - late * (wide ? 0.3 : 0.5));
  nest.rotation.set(0.25 + p * 0.8, time * 0.12 + p * 3.2, 0.1);
  camera.position.set(0, 0.3 + unravel * 0.5, (4.6 + unravel * 1.5) * mob);
  camera.lookAt(nest.position.x * 0.6, -0.1, 0);
  ground.position.y = -1.7 - unravel * 0.6;
  // 色ずれは、白に変わる前後の一瞬だけ強くする
  fx.uniforms.amt.value = 0.0009 + (seg(p, 0.48, 0.52) * (1 - seg(p, 0.52, 0.56)) + seg(p, 0.66, 0.70) * (1 - seg(p, 0.70, 0.74))) * 0.05;
  fx.uniforms.inv.value = inv; fx.uniforms.time.value = time;
  story.classList.toggle('inv', inv > 0.5); document.documentElement.classList.toggle('nest-inv', inv > 0.5);
  if (!still) caps.forEach(c => {
    const a = +c.dataset.a, b = +c.dataset.b; const o = Math.min(seg(p, a - .03, a + .02), 1 - seg(p, b - .02, b + .03));
    c.style.opacity = o; c.style.filter = o > .99 ? 'none' : `blur(${(1 - o) * 12}px)`; c.style.visibility = o < .01 ? 'hidden' : 'visible';
    c.querySelectorAll('.fill').forEach(f => { const k = fixed !== null ? +(c.dataset.fill || 1) : seg(p, a, a + (b - a) * .7); f.style.setProperty('--k', (k * 100).toFixed(1) + '%'); });
  });
  if (bar) { const cur = caps.filter(c => +c.dataset.a <= p + 0.001).pop(); if (cur && bar.textContent !== cur.dataset.ch) bar.textContent = cur.dataset.ch; }
  composer.render();
}

// 頭が画面に入っている間だけ描く
let on = false, raf = 0;
const loop = now => { draw(now); raf = on ? requestAnimationFrame(loop) : 0; };
addEventListener('resize', size); size();
if (fixed !== null || still) { draw(performance.now()); document.body.dataset.ready = '1'; }
else new IntersectionObserver(es => { on = es[0].isIntersecting; if (on && !raf) raf = requestAnimationFrame(loop); }).observe(story);
