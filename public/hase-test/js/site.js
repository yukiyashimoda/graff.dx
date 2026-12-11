/* 長谷機械商事：全ページ共通の動き（ヘッダー・メニュー・題の札・写真の目印・目盛り・出る動き） */
(() => {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ヘッダーと下の帯 */
  const hd = document.getElementById("hd"), bar = document.getElementById("bar"), contactEl = document.getElementById("contact");
  const onScroll = () => {
    hd.classList.toggle("on", scrollY > 30);
    if (!bar) return;
    const c = contactEl && contactEl.getBoundingClientRect();
    bar.classList.toggle("on", scrollY > innerHeight * .8 && !(c && c.top < innerHeight && c.bottom > 0));
  };
  addEventListener("scroll", onScroll, { passive: true }); onScroll();

  /* スマホのメニュー：ヘッダーのメニューを写して開く */
  const nav = hd.querySelector(".nav"), btn = hd.querySelector(".menu");
  const mn = document.createElement("nav"); mn.className = "mnav"; mn.setAttribute("aria-label", "メニュー");
  mn.innerHTML = [...nav.querySelectorAll("a")].map((a, i) => '<a href="' + a.getAttribute("href") + '"><b>' + String(i + 1).padStart(2, "0") + "</b>" + a.textContent + "<small>" + (a.dataset.ja || "") + "</small></a>").join("");
  document.body.appendChild(mn);
  const toggle = (on) => { document.body.classList.toggle("mopen", on); btn.setAttribute("aria-expanded", on); };
  btn.addEventListener("click", () => toggle(!document.body.classList.contains("mopen")));
  mn.addEventListener("click", (e) => { if (e.target.closest("a")) toggle(false); });
  addEventListener("keydown", (e) => { if (e.key === "Escape") toggle(false); });

  /* 章の頭を表題欄に */
  document.querySelectorAll("main section").forEach((sec) => {
    const bn = sec.querySelector(".bn"); if (!bn) return;
    sec.querySelectorAll(".lbl").forEach((l) => { if (l.closest(".contact")) return; const t = l.textContent; l.classList.add("tb"); l.innerHTML = '<span class="k">SEC.' + bn.textContent + '</span><span>' + t.toUpperCase() + '</span>'; });
  });

  /* 写真に四隅の目印と図番の線を付ける（番号は写真の順） */
  const figs = [...document.querySelectorAll(".fig")];
  const capText = (f, i) => { const v = f.querySelector(".vt"); return "FIG.0" + (i + 1) + (v ? " — " + v.textContent : ""); };
  figs.forEach((f, i) => { const m = document.createElement("div"); m.className = "marks";
    m.innerHTML = '<i class="a"></i><i class="b"></i><i class="c"></i><i class="d"></i><span class="dim ticks"></span><span class="cap">' + capText(f, i) + '</span>'; f.appendChild(m); f._m = m; });
  const placeMk = () => figs.forEach((f) => { const t = f.querySelector(".main"), fr = f.getBoundingClientRect(), r = t.getBoundingClientRect(), vw = document.documentElement.clientWidth, L = Math.max(r.left, 10), R = Math.min(r.right, vw - 10);
    Object.assign(f._m.style, { left: (L - fr.left) + "px", top: (r.top - fr.top) + "px", width: (R - L) + "px", height: r.height + "px" }); });

  /* 章の頭に目盛りの帯（1cm ごとに数字） */
  const rules = [...document.querySelectorAll("main section > .bn")].map((bn) => { const r = document.createElement("div"); r.className = "rule ticks"; r.setAttribute("aria-hidden", "true"); bn.after(r); return r; });
  const placeRules = () => { const step = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--mm")) * 10;
    rules.forEach((r) => { const n = Math.floor(r.clientWidth / step); r.innerHTML = Array.from({ length: n + 1 }, (_, k) => '<b style="left:' + k * step + 'px">' + k + "</b>").join(""); }); };
  const placeAll = () => { placeMk(); placeRules(); };
  placeAll(); addEventListener("resize", placeAll); addEventListener("load", placeAll); if (document.fonts) document.fonts.ready.then(placeAll);
  window.HASE = { capText, figs };

  /* 出る動き */
  if (!window.gsap || reduce) { document.querySelectorAll(".fade").forEach((n) => { n.style.opacity = 1; n.style.transform = "none"; }); return; }
  gsap.registerPlugin(ScrollTrigger);
  // 見出しの行は下から
  gsap.utils.toArray("main section:not(.kv) .rv > span").forEach((s) => gsap.from(s, { yPercent: 105, duration: 1.2, ease: "expo.out", scrollTrigger: { trigger: s.parentNode, start: "top 88%" } }));
  gsap.utils.toArray("main section:not(.kv) .fade").forEach((n) => gsap.to(n, { opacity: 1, y: 0, duration: 1, ease: "power3.out", scrollTrigger: { trigger: n, start: "top 90%" } }));
  // 写真は幕が上がるように出て、枠の中でゆっくり動く
  gsap.utils.toArray(".fig .ph").forEach((ph) => {
    gsap.fromTo(ph, { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: .9, ease: "expo.out", scrollTrigger: { trigger: ph, start: "top bottom" } });
    gsap.fromTo(ph.querySelector("img"), { scale: 1.18, yPercent: -4 }, { scale: 1.05, yPercent: 4, ease: "none", scrollTrigger: { trigger: ph, start: "top bottom", end: "bottom top", scrub: true } });
  });
  addEventListener("load", () => ScrollTrigger.refresh());
})();
