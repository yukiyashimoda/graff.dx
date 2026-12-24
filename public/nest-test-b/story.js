/* 会員100人を光の点にして、スクロールで「紹介 → 100人 → QR でつながる → 業種をこえて広がる」を見せる（2026-12-24）
   追加の部品なし。canvas の2Dに、自前で奥行きをつけて描く。
   ?p=0〜1 のときはその場面で止める（板を撮るため）。動きを減らす設定のときは止めた絵だけ出す。 */
(() => {
  const story = document.getElementById("story");
  if (!story) return;
  const cv = story.querySelector("canvas"), ctx = cv.getContext("2d");
  const caps = [...story.querySelectorAll(".cap")];
  const q = new URLSearchParams(location.search);
  const fixedP = q.has("p") ? Math.min(1, Math.max(0, parseFloat(q.get("p")) || 0)) : null;
  const still = fixedP !== null || /still/.test(location.search) || matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (still) story.classList.add("still");

  // ---- 乱数（毎回同じ並び） ----
  let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const ease = t => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t);
  const seg = (p, a, b) => ease((p - a) / (b - a));
  const lerp = (a, b, t) => a + (b - a) * t;

  // ---- 会員100人：オーナー5人 → 子20人 → 孫75人（紹介の系図） ----
  const N = 100, nodes = [];
  for (let i = 0; i < N; i++) nodes.push({ gen: i < 5 ? 0 : i < 25 ? 1 : 2, parent: -1 });
  for (let i = 5; i < 25; i++) nodes[i].parent = (i - 5) % 5;
  for (let i = 25; i < N; i++) nodes[i].parent = 5 + ((i - 25) % 20);

  // 置き方1：遠くにばらばら（頭）
  nodes.forEach(n => { const a = rnd() * 6.283, b = Math.acos(2 * rnd() - 1), r = 520 + rnd() * 380; n.cloud = [r * Math.sin(b) * Math.cos(a), r * Math.cos(b) * 0.7, r * Math.sin(b) * Math.sin(a)]; });
  // 置き方2：紹介の系図（オーナーを内側に、子・孫が外へ広がる）
  const ang = [];
  for (let i = 0; i < 5; i++) ang[i] = (i / 5) * 6.283;
  for (let i = 5; i < 25; i++) { const k = Math.floor((i - 5) / 5); ang[i] = ang[nodes[i].parent] + (k - 1.5) * 0.3; }
  for (let i = 25; i < N; i++) { const k = Math.floor((i - 25) / 20); ang[i] = ang[nodes[i].parent] + (k - 1.5) * 0.11; }
  nodes.forEach((n, i) => { const r = [70, 190, 320][n.gen]; n.tree = [r * Math.cos(ang[i]), r * Math.sin(ang[i]) * 0.86, (rnd() - 0.5) * 60 - n.gen * 18]; });
  // 置き方3：球（100人のまとまり）
  nodes.forEach((n, i) => { const y = 1 - (i + 0.5) / N * 2, r = Math.sqrt(1 - y * y), t = i * 2.39996; const R = 240; n.sphere = [R * r * Math.cos(t), R * y, R * r * Math.sin(t)]; });
  // 置き方4：空間いっぱいに広がる（奥まで）
  nodes.forEach(n => { n.spread = [(rnd() - 0.5) * 2600, (rnd() - 0.5) * 1500, -rnd() * 2400 + 500]; });

  // QR でつながった組（近い点どうしを優先して 150 本）
  const qr = [];
  for (let i = 0; i < N; i++) {
    const d = nodes.map((m, j) => [j, Math.hypot(...m.sphere.map((v, k) => v - nodes[i].sphere[k]))]).filter(x => x[0] !== i).sort((a, b) => a[1] - b[1]);
    for (let k = 0; k < 3; k++) if (rnd() < 0.55) { const j = d[k][0]; if (!qr.some(e => (e[0] === j && e[1] === i))) qr.push([i, j, rnd()]); }
  }
  qr.sort((a, b) => a[2] - b[2]);

  // 業種の名前と顔（広がる場面で一部の点に付ける）
  const labels = ["税理士", "美容", "建築・工務店", "Web 制作", "飲食", "不動産", "保険", "デザイン", "コンサルティング", "社労士", "医療", "人材"];
  const labelNodes = [3, 11, 19, 27, 38, 46, 54, 63, 71, 80, 88, 96];
  const faceNodes = [8, 30, 52, 67, 84, 99];
  const base = story.dataset.base || "";
  const faces = faceNodes.map((n, i) => { const im = new Image(); im.src = `${base}/img/p${i + 1}.jpg`; im.onload = () => draw(); return im; });

  // 星（奥行きのある粒）
  const stars = Array.from({ length: 420 }, () => [(rnd() - 0.5) * 4000, (rnd() - 0.5) * 2600, -rnd() * 4000 + 600, rnd()]);

  // 光の点の絵（加算で重ねる）
  const glow = document.createElement("canvas"); glow.width = glow.height = 64;
  { const g = glow.getContext("2d"), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, "rgba(255,255,255,1)"); r.addColorStop(0.18, "rgba(255,255,255,.85)"); r.addColorStop(0.45, "rgba(255,255,255,.18)"); r.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = r; g.fillRect(0, 0, 64, 64); }

  let W = 0, H = 0, dpr = 1;
  const size = () => { dpr = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; draw(); };

  const progress = () => {
    if (fixedP !== null) return fixedP;
    const r = story.getBoundingClientRect(), len = story.offsetHeight - innerHeight;
    return len > 0 ? Math.min(1, Math.max(0, -r.top / len)) : 0;
  };

  let t0 = performance.now(), sp = 0, raf = 0;
  function draw(now) {
    const time = still ? 0 : ((now || performance.now()) - t0) / 1000;
    const tp = fixedP !== null ? fixedP : still ? 0.62 : progress(); sp = still ? tp : sp + (tp - sp) * 0.12;   // スクロールに少し遅れてついてくる
    const p = sp;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);

    // 場面ごとの重み
    const toTree = seg(p, 0.12, 0.26), toSphere = seg(p, 0.34, 0.46), toSpread = seg(p, 0.70, 0.90);
    const treeEdge1 = seg(p, 0.18, 0.24), treeEdge2 = seg(p, 0.23, 0.30), treeFade = 1 - seg(p, 0.36, 0.44);
    const qrGrow = seg(p, 0.50, 0.66);
    const faceIn = seg(p, 0.58, 0.66) * (1 - seg(p, 0.92, 1)), labelIn = seg(p, 0.76, 0.86);
    const camZ = lerp(1150, 900, toTree) - toSpread * 900;   // 広がる場面で奥へ進む
    const yaw = time * 0.06 + p * 2.6, pitch = 0.22 * Math.sin(p * 3.1) + 0.12;
    const f = Math.max(Math.min(W, H) * 1.05, H * 0.78), cx = W * (W > 900 ? 0.62 : 0.5), cy = H * (W > 900 ? 0.5 : 0.42);
    const cyw = Math.cos(yaw * (1 - toSpread * 0.8)), syw = Math.sin(yaw * (1 - toSpread * 0.8)), cp = Math.cos(pitch), spt = Math.sin(pitch);

    const proj = (x, y, z) => {
      const x1 = x * cyw - z * syw, z1 = x * syw + z * cyw;
      const y1 = y * cp - z1 * spt, z2 = y * spt + z1 * cp;
      const d = camZ - z2; if (d < 40) return null;
      const s = f / d; return [cx + x1 * s, cy + y1 * s, s, d];
    };

    // 星（奥へ進むと手前へ流れる）
    ctx.globalCompositeOperation = "lighter";
    for (const st of stars) {
      const z = st[2] + toSpread * 900 + time * 6 % 4000;
      const d = 1300 - z; if (d < 60) continue;
      const s = f / d, x = cx + st[0] * s, y = cy + st[1] * s; if (x < -5 || x > W + 5 || y < -5 || y > H + 5) continue;
      ctx.globalAlpha = Math.min(0.75, 0.15 + st[3] * 0.5) * Math.min(1, s * 1.6);
      ctx.fillStyle = "#fff"; ctx.fillRect(x, y, Math.max(0.6, s * 1.4), Math.max(0.6, s * 1.4));
    }

    // 点の位置
    const P = nodes.map(n => {
      let v = n.cloud.map((c, k) => lerp(c, n.tree[k], toTree));
      v = v.map((c, k) => lerp(c, n.sphere[k], toSphere));
      v = v.map((c, k) => lerp(c, n.spread[k], toSpread));
      const wob = still ? 0 : Math.sin(time * 0.8 + n.sphere[0]) * 4;
      return proj(v[0], v[1] + wob, v[2]);
    });

    // 線（紹介の系図 → QR のつながり）
    const line = (a, b, al) => { if (!a || !b || al <= 0.01) return; const g = Math.min(1, (a[2] + b[2]) * 0.9); ctx.globalAlpha = al * g; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); };
    ctx.strokeStyle = "#fff"; ctx.lineWidth = 1;
    if (treeFade > 0) nodes.forEach((n, i) => { if (n.parent < 0) return; const t = n.gen === 1 ? treeEdge1 : treeEdge2; if (t <= 0) return;
      const a = P[n.parent], b = P[i]; if (!a || !b) return; const bx = lerp(a[0], b[0], t), by = lerp(a[1], b[1], t); line(a, [bx, by, b[2]], 0.75 * treeFade); });
    const shown = Math.floor(qr.length * qrGrow);
    for (let k = 0; k < shown; k++) { const [i, j] = qr[k]; line(P[i], P[j], 0.34 * (1 - toSpread * 0.35)); }

    // 点
    nodes.forEach((n, i) => { const a = P[i]; if (!a) return; const big = (n.gen === 0 ? 1.6 : n.gen === 1 ? 1.15 : 0.9) * lerp(1, 0.9, toSphere);
      const r = Math.max(2.5, a[2] * 19 * big); ctx.globalAlpha = Math.min(1, 0.3 + a[2] * 1.3) * lerp(0.6, 1, toTree); ctx.drawImage(glow, a[0] - r, a[1] - r, r * 2, r * 2); });

    // 顔（QR でつながった人）と業種の名前
    ctx.globalCompositeOperation = "source-over";
    if (faceIn > 0) faceNodes.forEach((ni, k) => { const a = P[ni]; const im = faces[k]; if (!a || !im.complete || !im.naturalWidth) return;
      const r = Math.max(10, Math.min(30, a[2] * 34)); ctx.globalAlpha = faceIn; ctx.save(); ctx.beginPath(); ctx.arc(a[0], a[1], r, 0, 6.283); ctx.clip(); ctx.drawImage(im, a[0] - r, a[1] - r, r * 2, r * 2); ctx.restore();
      ctx.strokeStyle = "rgba(255,255,255,.9)"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(a[0], a[1], r, 0, 6.283); ctx.stroke(); });
    if (labelIn > 0) { ctx.textBaseline = "middle"; labelNodes.forEach((ni, k) => { const a = P[ni]; if (!a) return; const fs = Math.max(11, Math.min(22, a[2] * 26));
      ctx.font = `300 ${fs}px Figtree, "Hiragino Sans", sans-serif`; ctx.globalAlpha = labelIn * Math.min(1, a[2] * 2.2); ctx.fillStyle = "#fff"; ctx.fillText(labels[k], a[0] + fs * 0.9, a[1]); }); }
    ctx.globalAlpha = 1;

    // 言葉：その場面の間だけ、ぼけから出て、ぼけて消える
    caps.forEach(c => { const a = +c.dataset.a, b = +c.dataset.b; const o = still ? (fixedP === null ? (a === 0 ? 1 : 0) : (p >= a && p < b ? 1 : 0)) : Math.min(seg(p, a - 0.03, a + 0.02), 1 - seg(p, b - 0.02, b + 0.03));
      c.style.opacity = o; c.style.filter = o > 0.99 ? "none" : `blur(${(1 - o) * 14}px)`; c.style.transform = `translateY(${(1 - o) * 18}px)`; c.style.visibility = o < 0.01 ? "hidden" : "visible"; });

    if (!still) raf = requestAnimationFrame(draw);
  }
  addEventListener("resize", size);
  size();
})();
