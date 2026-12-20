// 作品レンタル（仮）2026-12-21：data/rental-works.json からギャラリーの壁に掛け、選ぶと作品の情報を出す
(function () {
  var wall = document.getElementById('wall'), dlg = document.getElementById('view');
  var $ = function (id) { return document.getElementById(id); };
  var works = [], cur = 0, IMG = '/oneart-test/assets/img/rental/';
  function show(i) {
    cur = (i + works.length) % works.length;
    var w = works[cur];
    $('vImg').src = IMG + w.id + '-l.webp';
    $('vImg').alt = '「' + w.title + '」' + w.artist;
    $('vNo').textContent = String(cur + 1).padStart(2, '0') + ' / ' + works.length;
    $('vTitle').textContent = w.title;
    $('vChild').textContent = w.child;
    $('vArtist').textContent = w.artist;
    var a = $('vLink');
    if (w.link) { a.href = w.link; a.hidden = false; } else { a.removeAttribute('href'); a.hidden = true; }
  }
  fetch('/oneart-test/data/rental-works.json').then(function (r) { return r.json(); }).then(function (list) {
    works = list;
    list.forEach(function (w, i) {
      // 壁の1区画：スポットの当たる作品（白の細い額）と、横の名札
      var li = document.createElement('li');
      li.className = 'piece' + (w.h > w.w ? ' is-tall' : '');
      var hung = document.createElement('div'); hung.className = 'hung';
      var lit = document.createElement('span'); lit.className = 'lit';
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'work';
      b.setAttribute('aria-label', '「' + w.title + '」' + w.artist);
      var inner = document.createElement('span'); inner.className = 'work__in';
      var img = document.createElement('img');
      img.src = IMG + w.id + '-s.webp'; img.alt = ''; img.loading = i < 6 ? 'eager' : 'lazy';
      img.width = w.w; img.height = w.h;
      inner.appendChild(img); b.appendChild(inner); lit.appendChild(b);
      var cap = document.createElement('p'); cap.className = 'cap';
      [['cap__no', String(i + 1).padStart(2, '0')], ['cap__t', w.title]].forEach(function (c) {
        var sp = document.createElement('span'); sp.className = c[0]; sp.textContent = c[1]; cap.appendChild(sp);
      });
      // アーティスト × 子ども：名前の途中では折り返さない
      var who = document.createElement('span'); who.className = 'cap__p';
      [w.artist, '× ' + w.child].forEach(function (t, k) {
        var n = document.createElement('span'); n.textContent = t; who.appendChild(n);
        if (k === 0) who.appendChild(document.createTextNode(' '));
      });
      cap.appendChild(who);
      hung.appendChild(lit); hung.appendChild(cap); li.appendChild(hung);
      b.addEventListener('click', function () { show(i); if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', ''); });
      wall.appendChild(li);
    });
  });
  $('vPrev').addEventListener('click', function () { show(cur - 1); });
  $('vNext').addEventListener('click', function () { show(cur + 1); });
  $('vClose').addEventListener('click', function () { dlg.close(); });
  dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft') show(cur - 1); if (e.key === 'ArrowRight') show(cur + 1); });
})();
