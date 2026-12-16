// 読む文章は静止させ、絵と数字の変化だけを見せる。画面外で表示をロックしない。
(() => {
  if (!window.gsap || !document.documentElement.classList.contains('motion')) return;
  const desktop = matchMedia('(min-width:768px)');
  function once(selector, enter, margin = '0px 0px 8px') {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        observer.unobserve(entry.target);
        enter(entry.target);
      }
    }, {rootMargin:margin});
    document.querySelectorAll(selector).forEach(el => observer.observe(el));
  }
  function reveal(el, inset, delay=0) {
    gsap.fromTo(el, {clipPath:'inset(' + inset + ')'}, {
      clipPath:'inset(0% 0% 0% 0%)', duration:.95, delay,
      ease:'power3.inOut', clearProps:'clipPath'
    });
  }
  once('.about .lede', el => {
    gsap.from(el.children, {opacity:0, x:-16, stagger:.16, duration:.62, ease:'power2.out'});
  });
  once('.making .hl, .sap .hl, .works .hl, .next .hl', el => reveal(el,'0% 0% 100% 0%'));
  once('.making li:nth-child(2) img', el => gsap.from(el,{opacity:0,duration:.8}));
  once('.making li:nth-child(3) img', el => reveal(el,'0% 100% 0% 0%',desktop.matches ? .35 : 0));
  once('.sap__photo', el => reveal(el,'0% 48% 0% 48%'));
  once('.stat dd, .making__share', el => {
    const node = el.firstChild;
    const total = Number(node.textContent);
    if (!Number.isFinite(total)) return;
    const state = {n:0};
    gsap.to(state,{n:total,duration:1.05,ease:'power2.out',
      onUpdate:() => {node.textContent = Math.round(state.n);}});
    gsap.from(el.querySelector('small'),{opacity:0,duration:.42,delay:.4});
  });
  once('.logos', el => gsap.from(el.children, {opacity:0,scale:.94,stagger:.075,duration:.55}));
  once('.works .card__img', el => {
    if (!desktop.matches) reveal(el,'0% 0% 100% 0%');
  });
  if (window.ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);
    gsap.matchMedia().add(desktop.media, () => {
      document.querySelectorAll('.works .cards li').forEach((el,i) => {
        gsap.fromTo(el, {y:i%2 ? 38 : 12}, {y:i%2 ? -38 : -12, ease:'none',
          scrollTrigger:{trigger:el,start:'top bottom',end:'bottom top',scrub:.45}});
      });
    });
  }
  // 終章に近づいたときだけ水彩を用意。画面外での停止はインク側が行う。
  once('.finale', el => {
    if (!window.OneartInk || !document.documentElement.classList.contains('webgl')) return;
    const canvas = document.createElement('canvas');
    canvas.className = 'finale__ink';
    canvas.setAttribute('aria-hidden','true');
    el.prepend(canvas);
    try {
      if (!OneartInk.create(canvas,{host:canvas,onPlate:()=>{},onLost:()=>canvas.remove()})) canvas.remove();
    } catch { canvas.remove(); }
  }, '320px');
})();
