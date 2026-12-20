// 作品レンタル（仮）2026-12-21：data/rental-works.json から壁に並べ、選ぶと作品の情報を出す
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
      var li = document.createElement('li');
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'work';
      b.setAttribute('aria-label', '「' + w.title + '」' + w.artist);
      var img = document.createElement('img');
      img.src = IMG + w.id + '-s.webp'; img.alt = ''; img.loading = i < 8 ? 'eager' : 'lazy';
      img.width = w.w; img.height = w.h;
      b.appendChild(img);
      b.addEventListener('click', function () { show(i); if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', ''); });
      li.appendChild(b); wall.appendChild(li);
    });
  });
  $('vPrev').addEventListener('click', function () { show(cur - 1); });
  $('vNext').addEventListener('click', function () { show(cur + 1); });
  $('vClose').addEventListener('click', function () { dlg.close(); });
  dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft') show(cur - 1); if (e.key === 'ArrowRight') show(cur + 1); });
})();
