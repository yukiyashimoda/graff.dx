// 作品レンタル（仮）2026-12-21：data/rental-works.json から1点ずつ壁に掛け、横のスワイプで移る。下の一覧を押すとその作品へ
(function () {
  var track = document.getElementById('track'), thumbs = document.getElementById('thumbs');
  var prev = document.getElementById('prev'), next = document.getElementById('next');
  var IMG = '/oneart-test/assets/img/rental/', works = [], cur = 0, ticking = false;
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function go(i, smooth) {
    i = Math.max(0, Math.min(works.length - 1, i));
    track.scrollTo({ left: i * track.clientWidth, behavior: smooth === false ? 'auto' : 'smooth' });
  }
  function mark(i) {
    if (i === cur && thumbs.querySelector('[aria-current="true"]')) return;
    cur = i;
    thumbs.querySelectorAll('.thumb').forEach(function (t, k) { t.setAttribute('aria-current', k === i ? 'true' : 'false'); });
    var t = thumbs.children[i]; if (t) {
      var l = t.offsetLeft - (thumbs.clientWidth - t.offsetWidth) / 2;
      thumbs.scrollTo({ left: l, behavior: 'smooth' });
    }
    prev.disabled = i === 0; next.disabled = i === works.length - 1;
  }
  fetch('/oneart-test/data/rental-works.json').then(function (r) { return r.json(); }).then(function (list) {
    works = list;
    list.forEach(function (w, i) {
      // 舞台の1枚：スポットの当たる作品（白の細い額）と名札
      var li = el('li', 'slide');
      li.setAttribute('aria-roledescription', 'スライド');
      li.setAttribute('aria-label', (i + 1) + ' / ' + list.length);
      var lit = el('span', 'lit'), fr = el('span', 'work'), img = el('img');
      img.src = IMG + w.id + '-l.webp'; img.alt = '「' + w.title + '」' + w.artist;
      img.width = w.w; img.height = w.h; img.loading = i < 2 ? 'eager' : 'lazy'; img.decoding = 'async';
      fr.appendChild(img); lit.appendChild(fr); li.appendChild(lit);
      var cap = el('div', 'cap');
      cap.appendChild(el('p', 'cap__no', String(i + 1).padStart(2, '0') + ' / ' + list.length));
      cap.appendChild(el('h2', 'cap__t', w.title));
      var dl = el('dl', 'cap__dl');
      [['アーティスト', w.artist], ['コラボした子ども', w.child]].forEach(function (r) {
        var d = el('div'); d.appendChild(el('dt', null, r[0])); d.appendChild(el('dd', null, r[1])); dl.appendChild(d);
      });
      cap.appendChild(dl);
      if (w.link) { var a = el('a', 'cap__link', 'アーティストのページ'); a.href = w.link; a.target = '_blank'; a.rel = 'noopener noreferrer'; cap.appendChild(a); }
      li.appendChild(cap); track.appendChild(li);
      // 下の一覧
      var tl = el('li'), b = el('button', 'thumb'), ti = el('img');
      b.type = 'button'; b.setAttribute('aria-label', (i + 1) + '「' + w.title + '」');
      ti.src = IMG + w.id + '-s.webp'; ti.alt = ''; ti.width = w.w; ti.height = w.h; ti.loading = i < 10 ? 'eager' : 'lazy';
      b.appendChild(ti); b.addEventListener('click', function () { go(i); });
      tl.appendChild(b); thumbs.appendChild(tl);
    });
    mark(0);
  });
  track.addEventListener('scroll', function () {
    if (ticking) return; ticking = true;
    requestAnimationFrame(function () { ticking = false; mark(Math.round(track.scrollLeft / track.clientWidth)); });
  }, { passive: true });
  prev.addEventListener('click', function () { go(cur - 1); });
  next.addEventListener('click', function () { go(cur + 1); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(cur - 1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); go(cur + 1); }
  });
  // 幅が変わっても同じ作品のまま
  window.addEventListener('resize', function () { go(cur, false); });
})();
