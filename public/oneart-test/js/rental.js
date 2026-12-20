// 作品レンタル（仮）2026-12-21：data/rental-works.json から1点ずつ壁に掛け、横のスワイプで移る。下の一覧を押すとその作品へ。
// 一覧を引き上げると、全作品のシート（スマホ2列）。名札から「レンタルを申し込む」でカートへ。成約済みの作品は申し込めない
(function () {
  var track = document.getElementById('track'), thumbs = document.getElementById('thumbs');
  var prev = document.getElementById('prev'), next = document.getElementById('next');
  var sheet = document.getElementById('sheet'), panel = document.getElementById('sheetPanel'), grid = document.getElementById('sheetGrid');
  var openBtn = document.getElementById('sheetOpen'), bar = document.getElementById('thumbsBar');
  var IMG = '/oneart-test/assets/img/rental/', works = [], cur = 0, ticking = false, rented = {};
  var Cart = window.OneartCart;
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function go(i, smooth) {
    i = Math.max(0, Math.min(works.length - 1, i));
    track.scrollTo({ left: i * track.clientWidth, behavior: smooth === false ? 'auto' : 'smooth' });
  }
  function mark(i) {
    if (i === cur && thumbs.querySelector('[aria-current="true"]')) return;
    cur = i;
    thumbs.querySelectorAll('.thumb').forEach(function (t, k) { t.setAttribute('aria-current', k === i ? 'true' : 'false'); });
    var t = thumbs.children[i]; if (t) thumbs.scrollTo({ left: t.offsetLeft - (thumbs.clientWidth - t.offsetWidth) / 2, behavior: 'smooth' });
    prev.disabled = i === 0; next.disabled = i === works.length - 1;
  }

  // 申し込みボタン・成約済みの印を今の状態に合わせる
  function paintState() {
    works.forEach(function (w, i) {
      var slide = track.children[i], gone = !!rented[w.id], inCart = Cart.has(w.id);
      if (!slide) return;
      slide.classList.toggle('is-rented', gone);
      var act = slide.querySelector('.cap__act');
      act.innerHTML = '';
      if (gone) {
        var b = el('button', 'buy is-off', '成約済み'); b.type = 'button'; b.disabled = true; act.appendChild(b);
      } else if (inCart) {
        var a = el('a', 'buy is-in', 'カートを見る'); a.href = '/oneart-test/rental-cart.html'; act.appendChild(a);
        act.appendChild(el('p', 'buy__note', 'カートに入っています'));
      } else {
        var add = el('button', 'buy', 'レンタルを申し込む'); add.type = 'button';
        add.addEventListener('click', function () { Cart.add(w.id); });
        act.appendChild(add);
      }
      var tb = thumbs.children[i] && thumbs.children[i].querySelector('.thumb'); if (tb) tb.classList.toggle('is-rented', gone);
      var gc = grid.children[i]; if (gc) gc.classList.toggle('is-rented', gone);
    });
  }

  fetch('/oneart-test/data/rental-works.json').then(function (r) { return r.json(); }).then(function (list) {
    works = list;
    document.getElementById('sheetCount').textContent = '（' + list.length + '点）';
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
      var head = el('div', 'cap__head');
      head.appendChild(el('p', 'cap__no', String(i + 1).padStart(2, '0') + ' / ' + list.length));
      head.appendChild(el('span', 'cap__done', '成約済み'));
      cap.appendChild(head);
      cap.appendChild(el('h2', 'cap__t', w.title));
      var dl = el('dl', 'cap__dl');
      var da = el('div'); da.appendChild(el('dt', null, 'アーティスト'));
      var dd = el('dd');
      // アーティスト名をタグのボタンに（リンクのない人は文字のまま）
      if (w.link) { var tag = el('a', 'tag', w.artist); tag.href = w.link; tag.target = '_blank'; tag.rel = 'noopener noreferrer'; tag.setAttribute('aria-label', w.artist + 'のページ（別のタブ）'); dd.appendChild(tag); }
      else dd.textContent = w.artist;
      da.appendChild(dd); dl.appendChild(da);
      var dc = el('div'); dc.appendChild(el('dt', null, 'コラボした子ども')); dc.appendChild(el('dd', null, w.child)); dl.appendChild(dc);
      cap.appendChild(dl);
      cap.appendChild(el('p', 'cap__price', '66,000円（税込）／12ヶ月'));
      cap.appendChild(el('div', 'cap__act'));
      li.appendChild(cap); track.appendChild(li);
      // 下の一覧
      var tl = el('li'), b = el('button', 'thumb'), ti = el('img');
      b.type = 'button'; b.setAttribute('aria-label', (i + 1) + '「' + w.title + '」');
      ti.src = IMG + w.id + '-s.webp'; ti.alt = ''; ti.width = w.w; ti.height = w.h; ti.loading = i < 10 ? 'eager' : 'lazy';
      b.appendChild(ti); b.addEventListener('click', function () { go(i); });
      tl.appendChild(b); thumbs.appendChild(tl);
      // シートの一覧
      var gl = el('li'), gb = el('button', 'card'), gi = el('img');
      gb.type = 'button';
      gi.src = IMG + w.id + '-s.webp'; gi.alt = ''; gi.width = w.w; gi.height = w.h; gi.loading = 'lazy';
      var gf = el('span', 'card__fig'); gf.appendChild(gi); gb.appendChild(gf);
      gb.appendChild(el('span', 'card__no', String(i + 1).padStart(2, '0')));
      gb.appendChild(el('span', 'card__t', w.title));
      gb.appendChild(el('span', 'card__p', w.artist));
      gb.appendChild(el('span', 'card__done', '成約済み'));
      gb.addEventListener('click', function () { closeSheet(); go(i, false); });
      gl.appendChild(gb); grid.appendChild(gl);
    });
    mark(0); paintState();
    return fetch('/api/oneart/rental', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (st) {
      rented = {}; (st.unavailable || []).forEach(function (id) { rented[id] = true; });
      paintState();
    }).catch(function () {});
  });
  document.addEventListener('cartchange', paintState);

  track.addEventListener('scroll', function () {
    if (ticking) return; ticking = true;
    requestAnimationFrame(function () { ticking = false; mark(Math.round(track.scrollLeft / track.clientWidth)); });
  }, { passive: true });
  prev.addEventListener('click', function () { go(cur - 1); });
  next.addEventListener('click', function () { go(cur + 1); });
  document.addEventListener('keydown', function (e) {
    if (!sheet.hidden) { if (e.key === 'Escape') closeSheet(); return; }
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(cur - 1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); go(cur + 1); }
  });
  window.addEventListener('resize', function () { go(cur, false); });

  // ── 一覧のシート：下の一覧を引き上げる・押すと開く。下に引き下げる・外を押すと閉じる ──
  function openSheet() {
    if (!sheet.hidden) return;
    sheet.hidden = false; openBtn.setAttribute('aria-expanded', 'true');
    var c = grid.children[cur]; if (c) c.scrollIntoView({ block: 'center' });
    requestAnimationFrame(function () { sheet.classList.add('is-open'); });
  }
  function closeSheet() {
    if (sheet.hidden) return;
    sheet.classList.remove('is-open'); openBtn.setAttribute('aria-expanded', 'false');
    panel.style.transform = '';
    setTimeout(function () { sheet.hidden = true; }, 280);
  }
  openBtn.addEventListener('click', openSheet);
  sheet.querySelectorAll('[data-close]').forEach(function (x) { x.addEventListener('click', closeSheet); });
  // 下の一覧を上に引き上げたら開く（横のスワイプとは向きで分ける）
  var sy = null, sx = 0;
  bar.addEventListener('touchstart', function (e) { sy = e.touches[0].clientY; sx = e.touches[0].clientX; }, { passive: true });
  bar.addEventListener('touchmove', function (e) {
    if (sy == null) return;
    var dy = e.touches[0].clientY - sy, dx = e.touches[0].clientX - sx;
    if (dy < -36 && Math.abs(dy) > Math.abs(dx) * 1.4) { sy = null; openSheet(); }
  }, { passive: true });
  bar.addEventListener('touchend', function () { sy = null; });
  // シートの上の端を下に引き下げたら閉じる
  var hy = null, head = document.getElementById('sheetHead');
  head.addEventListener('touchstart', function (e) { hy = e.touches[0].clientY; panel.style.transition = 'none'; }, { passive: true });
  head.addEventListener('touchmove', function (e) { if (hy == null) return; var d = Math.max(0, e.touches[0].clientY - hy); panel.style.transform = 'translateY(' + d + 'px)'; }, { passive: true });
  head.addEventListener('touchend', function (e) {
    if (hy == null) return;
    var d = e.changedTouches[0].clientY - hy; hy = null; panel.style.transition = '';
    if (d > 80) closeSheet(); else panel.style.transform = '';
  });
})();
