// 作品レンタルのカート（2026-12-21）。WBY と同じく、この端末の localStorage に作品の id だけを入れる。金額と空きはサーバーで確かめる
(function () {
  var KEY = 'oneartRentalCart';
  function read() { try { var v = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(v) ? v.filter(function (x) { return typeof x === 'string'; }) : []; } catch (e) { return []; } }
  function write(v) { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) {} paint(); document.dispatchEvent(new CustomEvent('cartchange')); }
  function paint() {
    var n = read().length;
    document.querySelectorAll('[data-cart-count]').forEach(function (el) { el.textContent = n; el.hidden = n === 0; });
  }
  window.OneartCart = {
    items: read,
    has: function (id) { return read().indexOf(id) >= 0; },
    add: function (id) { var v = read(); if (v.indexOf(id) < 0) { v.push(id); write(v); } },
    remove: function (id) { write(read().filter(function (x) { return x !== id; })); },
    clear: function () { write([]); },
    paint: paint,
  };
  window.addEventListener('storage', function (e) { if (e.key === KEY) { paint(); document.dispatchEvent(new CustomEvent('cartchange')); } });
  paint();
})();
