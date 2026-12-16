// 原画の比率をスライダーと表示で共有する。操作後は自動で動かさない。
(function () {
  const range = document.querySelector('.compare input');
  const stage = range.parentElement;
  let intro;
  function paint() {
    stage.style.setProperty('--split', range.value + '%');
    range.setAttribute('aria-valuetext', '原画 ' + range.value + '%、完成作品 ' + (100 - range.value) + '%');
  }
  function stop() {
    if (intro) intro.kill();
    paint();
  }
  range.addEventListener('input', stop);
  range.addEventListener('pointerdown', stop);
  range.addEventListener('focus', stop);
  paint();
  if (window.gsap && window.ScrollTrigger && document.documentElement.classList.contains('motion')) {
    intro = gsap.fromTo(range, {value:100}, {
      value:36, duration:1.35, ease:'power3.inOut', onUpdate:paint,
      scrollTrigger:{trigger:stage, start:'top 78%', once:true}
    });
    paint();
  }
})();
