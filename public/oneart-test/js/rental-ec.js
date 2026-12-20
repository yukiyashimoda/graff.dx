// 作品レンタルのカート・手続き・完了の画面（2026-12-21）。金額と空きはサーバー（/api/oneart/rental）で確かめ直す
(function () {
  var page = document.querySelector('main').getAttribute('data-page');
  var Cart = window.OneartCart, IMG = '/oneart-test/assets/img/rental/';
  var PREF = ['北海道','青森県','岩手県','宮城県','秋田県','山形県','福島県','茨城県','栃木県','群馬県','埼玉県','千葉県','東京都','神奈川県','新潟県','富山県','石川県','福井県','山梨県','長野県','岐阜県','静岡県','愛知県','三重県','滋賀県','京都府','大阪府','兵庫県','奈良県','和歌山県','鳥取県','島根県','岡山県','広島県','山口県','徳島県','香川県','愛媛県','高知県','福岡県','佐賀県','長崎県','熊本県','大分県','宮崎県','鹿児島県','沖縄県'];
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function yen(n) { return n.toLocaleString('ja-JP') + '円'; }
  function $(id) { return document.getElementById(id); }

  if (page === 'complete') {
    var q = new URLSearchParams(location.search);
    $('orderNo').textContent = q.get('no') || '';
    $('doneText').textContent = q.get('pay') === 'card'
      ? 'カードのお支払いが確認できしだい、確認のメールをお送りします。設置の日程は担当者からご連絡します。'
      : '確認のメールをお送りしました。内容を確認し、請求書と設置の日程のご案内をお送りします。';
    Cart.clear();
    return;
  }

  var works = [], state = { price: 66000, months: 12, card: false, unavailable: [] };
  Promise.all([
    fetch('/oneart-test/data/rental-works.json').then(function (r) { return r.json(); }),
    fetch('/api/oneart/rental', { cache: 'no-store' }).then(function (r) { return r.json(); }).catch(function () { return state; }),
  ]).then(function (res) {
    works = res[0]; state = res[1] || state;
    render();
    if (page === 'checkout') setupForm();
  });
  document.addEventListener('cartchange', function () { if (works.length) render(); });

  function render() {
    var ids = Cart.items().filter(function (id) { return works.some(function (w) { return w.id === id; }); });
    var list = $('lines'); list.innerHTML = '';
    var gone = 0;
    ids.forEach(function (id) {
      var w = works.find(function (x) { return x.id === id; }), out = state.unavailable.indexOf(id) >= 0;
      if (out) gone++;
      var li = el('li', 'line' + (out ? ' is-gone' : ''));
      var fig = el('span', 'line__fig'), img = el('img'); img.src = IMG + id + '-s.webp'; img.alt = ''; img.width = w.w; img.height = w.h; fig.appendChild(img); li.appendChild(fig);
      var tx = el('div');
      tx.appendChild(el('p', 'line__t', w.title));
      tx.appendChild(el('p', 'line__p', w.artist + ' × ' + w.child));
      var y = el('p', 'line__y', yen(state.price)); y.appendChild(el('small', null, '（税込）／' + state.months + 'ヶ月')); tx.appendChild(y);
      li.appendChild(tx);
      var x = el('button', 'line__x', '削除'); x.type = 'button'; x.addEventListener('click', function () { Cart.remove(id); });
      li.appendChild(x);
      list.appendChild(li);
    });
    var live = ids.length - gone, empty = ids.length === 0;
    $('empty').hidden = !empty;
    $('sumTotal').textContent = yen(state.price * live);
    if (page === 'cart') {
      $('sum').hidden = empty;
      $('sumCount').textContent = live + '点';
      var warn = $('warn');
      warn.hidden = !gone;
      warn.textContent = gone ? '成約済みになった作品があります。削除してからお進みください。' : '';
      var to = $('toCheckout');
      to.classList.toggle('is-off', gone > 0 || live === 0);
      to.setAttribute('aria-disabled', String(gone > 0 || live === 0));
      to.onclick = function (e) { if (gone > 0 || live === 0) e.preventDefault(); };
    } else {
      $('mini').hidden = empty;
      $('form').hidden = empty;
      var ie = document.querySelector('[data-for="items"]');
      ie.hidden = !gone; ie.textContent = gone ? '成約済みになった作品があります。カートから削除してください。' : '';
    }
  }

  function setupForm() {
    var form = $('form');
    if (new URLSearchParams(location.search).get('canceled')) $('canceled').hidden = false;
    var sel = $('prefecture');
    PREF.forEach(function (p) { var o = el('option', null, p); o.value = p; sel.appendChild(o); });
    // 開始の希望日は明日から
    var t = new Date(Date.now() + 9 * 3600 * 1000 + 86400000).toISOString().slice(0, 10);
    $('start').min = t;
    var dw = $('start').parentNode;
    function syncDate() { dw.classList.toggle('has-v', !!$('start').value); }
    $('start').addEventListener('input', syncDate); $('start').addEventListener('change', syncDate); syncDate();
    // カード払いは Stripe の鍵が入ったときだけ
    var card = form.querySelector('[data-card]');
    card.hidden = !state.card;
    if (!state.card) form.querySelector('input[value="invoice"]').checked = true;
    var company = form.querySelector('[data-company]');
    function syncCompany() { var v = form.querySelector('input[name="type"]:checked'); company.hidden = !(v && v.value === '法人'); }
    form.addEventListener('change', function (e) { if (e.target.name === 'type') syncCompany(); });
    syncCompany();

    function clear() {
      form.querySelectorAll('.f.is-err').forEach(function (f) { f.classList.remove('is-err'); });
      form.querySelectorAll('.f .err').forEach(function (e) { e.remove(); });
      form.querySelector('.msg').textContent = '';
    }
    function mark(name, text) {
      if (name === 'items') { var ie = form.querySelector('[data-for="items"]'); ie.hidden = false; ie.textContent = text; return; }
      var f = form.querySelector('[name="' + name + '"]'); f = f && f.closest('.f');
      if (!f) return;
      f.classList.add('is-err'); f.appendChild(el('p', 'err', text));
    }
    form.addEventListener('submit', function (e) {
      e.preventDefault(); clear();
      var body = {}; new FormData(form).forEach(function (v, k) { body[k] = v; });
      body.agree = form.querySelector('[name="agree"]').checked ? '同意する' : '';
      if (body.type !== '法人') body.company = '';
      body.items = Cart.items();
      var btn = form.querySelector('.send'); btn.disabled = true;
      fetch('/api/oneart/rental/order', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) })
        .then(function (r) { return r.json().catch(function () { return { ok: false }; }); })
        .then(function (res) {
          if (res.ok && res.redirect) { location.href = res.redirect; return; }
          btn.disabled = false;
          if (res.taken) { state.unavailable = state.unavailable.concat(res.taken); render(); }
          if (res.errors) {
            Object.keys(res.errors).forEach(function (k) { mark(k, res.errors[k]); });
            var first = form.querySelector('.is-err, [data-for="items"]:not([hidden])'); if (first) first.scrollIntoView({ behavior: 'smooth', block: 'center' });
            form.querySelector('.msg').textContent = '入力内容をご確認ください。';
          } else form.querySelector('.msg').textContent = res.error || '送信できませんでした。時間をおいてもう一度お試しください。';
        })
        .catch(function () { btn.disabled = false; form.querySelector('.msg').textContent = '送信できませんでした。通信の状態をご確認ください。'; });
    });
  }
})();
