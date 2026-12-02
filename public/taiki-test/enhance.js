// graff.dx の試作にだけ入れる動き：背景写真の切り替えと、点検の流れ
(function () {
  var html = document.documentElement;
  html.classList.add('js');
  var PH = {
    night: ['/taiki-test/img/night.jpg', 'linear-gradient(180deg, rgba(4,26,59,.9) 0%, rgba(4,26,59,.66) 50%, rgba(4,26,59,.86) 100%)', 'center'],
    panel: ['/taiki-test/img/panel.jpg', 'linear-gradient(90deg, rgba(4,26,59,.92) 0%, rgba(4,26,59,.76) 55%, rgba(4,26,59,.6) 100%)', 'center'],
    portrait: ['/taiki-test/img/portrait.jpg', 'linear-gradient(90deg, rgba(42,138,172,.94) 0%, rgba(42,138,172,.84) 50%, rgba(42,138,172,.6) 100%)', '70% 30%']
  };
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

  var photoSecs = [].slice.call(document.querySelectorAll('section[data-photo]'));
  var steps = document.querySelector('.flow-steps');
  var line = steps && steps.querySelector('.flowline');
  var items = steps ? [].slice.call(steps.querySelectorAll('li')) : [];
  var current = null, ticking = false;

  function update() {
    ticking = false;
    var vh = window.innerHeight, mid = vh * 0.55;
    var next = null;
    photoSecs.forEach(function (s) {
      var r = s.getBoundingClientRect();
      if (r.top < mid && r.bottom > vh * 0.3) next = s.getAttribute('data-photo');
    });
    if (next !== current) {
      if (current) layers[current].classList.remove('on');
      if (next) layers[next].classList.add('on');
      current = next;
    }
    if (steps) {
      var sr = steps.getBoundingClientRect();
      var start = sr.top + 36, len = sr.height - 72;
      var p = Math.max(0, Math.min(1, (mid - start) / len));
      line.style.setProperty('--p', p.toFixed(4));
      var reach = start + p * len;
      items.forEach(function (li) {
        var dotY = li.getBoundingClientRect().top + 42;
        li.classList.toggle('on', dotY <= reach + 1);
      });
    }
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  window.addEventListener('load', update);
  update();
})();
