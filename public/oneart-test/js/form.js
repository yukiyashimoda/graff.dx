// ONEART SAPPORO サポーターのフォーム：/api/oneart/submit に送る（2026-12-21）
(function () {
  var form = document.getElementById('form');
  if (!form) return;
  var company = form.querySelector('[data-company]');
  function syncCompany() {
    var t = form.querySelector('input[name="type"]:checked');
    var corp = !t || t.value === '法人';
    company.hidden = !corp;
    company.querySelector('.req').hidden = !corp;
  }
  form.addEventListener('change', function (e) { if (e.target.name === 'type') syncCompany(); });
  syncCompany();

  function clear() {
    form.querySelectorAll('.f.is-err').forEach(function (f) { f.classList.remove('is-err'); });
    form.querySelectorAll('.err').forEach(function (e) { e.remove(); });
    form.querySelector('.msg').textContent = '';
  }
  function mark(name, text) {
    var el = form.querySelector('[name="' + name + '"]');
    var f = el && el.closest('.f');
    if (!f) return;
    f.classList.add('is-err');
    var p = document.createElement('p'); p.className = 'err'; p.textContent = text; f.appendChild(p);
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    clear();
    var fd = new FormData(form), body = {};
    fd.forEach(function (v, k) { body[k] = v; });
    if (form.querySelector('[name="agree"]')) body.agree = form.querySelector('[name="agree"]').checked ? '同意する' : '';
    var btn = form.querySelector('.send');
    btn.disabled = true;
    fetch('/api/oneart/submit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) })
      .then(function (r) { return r.json().catch(function () { return { ok: false }; }); })
      .then(function (res) {
        if (res.ok) {
          form.hidden = true;
          document.querySelector('.switch').hidden = true;
          var done = document.getElementById('done'); done.hidden = false;
          window.scrollTo({ top: 0, behavior: 'smooth' });
          return;
        }
        if (res.errors) {
          Object.keys(res.errors).forEach(function (k) { mark(k, res.errors[k]); });
          var first = form.querySelector('.f.is-err'); if (first) first.scrollIntoView({ behavior: 'smooth', block: 'center' });
          form.querySelector('.msg').textContent = '入力内容をご確認ください。';
        } else {
          form.querySelector('.msg').textContent = res.error || '送信できませんでした。時間をおいてもう一度お試しください。';
        }
      })
      .catch(function () { form.querySelector('.msg').textContent = '送信できませんでした。通信の状態をご確認ください。'; })
      .finally(function () { btn.disabled = false; });
  });
})();
