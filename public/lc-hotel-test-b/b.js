// LC五稜郭ホテル 採用トップ 別パターン：ふわっと出す・メニュー・画面下のボタン・応募フォーム（送信はまだつないでいない）
(function(){
  var rv=document.querySelectorAll('.rv');
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } }); },{rootMargin:'0px 0px -8% 0px'});
    [].forEach.call(rv,function(el){ io.observe(el); });
  } else [].forEach.call(rv,function(el){ el.classList.add('in'); });

  // メニュー
  var btn=document.querySelector('.dots'), menu=document.getElementById('menu'), root=document.documentElement;
  function close(){ menu.hidden=true; root.classList.remove('menu-open'); btn.setAttribute('aria-expanded','false'); btn.setAttribute('aria-label','メニューを開く'); document.body.style.overflow=''; }
  btn.addEventListener('click',function(){
    if(menu.hidden){ menu.hidden=false; root.classList.add('menu-open'); btn.setAttribute('aria-expanded','true'); btn.setAttribute('aria-label','メニューを閉じる'); document.body.style.overflow='hidden'; }
    else close();
  });
  [].forEach.call(menu.querySelectorAll('a'),function(a){ a.addEventListener('click',close); });
  document.addEventListener('keydown',function(e){ if(e.key==='Escape' && !menu.hidden) close(); });

  // 画面下のボタン：最初の画面と応募欄が見えている間は隠す
  var dock=document.querySelector('.dock'), hero=document.querySelector('.hero'), apply=document.getElementById('apply');
  // .hero か応募欄がないページでは見張らない（observe が止まって、下の応募フォームの処理まで届かなくなるため。2026-12-09）
  if(dock && hero && apply && 'IntersectionObserver' in window){
    var seen={hero:true, apply:false};
    var ob=new IntersectionObserver(function(es){ es.forEach(function(e){ seen[e.target===hero?'hero':'apply']=e.isIntersecting; }); dock.classList.toggle('off', seen.hero||seen.apply); },{rootMargin:'0px 0px -20% 0px'});
    ob.observe(hero); ob.observe(apply);
  } else if(dock && !('IntersectionObserver' in window)) dock.classList.remove('off');

  // 応募フォーム。本番のドメインでは /api/apply へ送る。テスト用のページでは見本のまま（送信しない）
  var form=document.querySelector('form.form');
  if(form){
    var live=location.hostname==='lc-goryokaku-hotel-recruit.com'||location.hostname==='localhost';
    var t0=Date.now(), busy=false;
    form.addEventListener('submit',function(ev){
      ev.preventDefault();
      var d=form.querySelector('.done'), b=form.querySelector('button[type=submit]');
      // 知らせが画面の下の帯に隠れないよう、見える所まで動かす
      function say(m){ if(d){ d.textContent=m; d.hidden=false; if(d.scrollIntoView) d.scrollIntoView({block:'center',behavior:'smooth'}); } }
      if(!live){ say('送信しました。ホテルからご連絡します。'); return; }
      if(busy) return;
      var nm=form.querySelector('#nm').value.replace(/^\s+|\s+$/g,''), tel=form.querySelector('#tel').value;
      var band=form.querySelector('input[name=band]:checked'), want=form.querySelector('input[name=want]:checked');
      if(!nm){ say('お名前を入力してください。'); return; }
      if(tel.replace(/[^0-9０-９]/g,'').length<10){ say('電話番号を入力してください。'); return; }
      var label=b.textContent; busy=true; b.disabled=true; b.textContent='送信中…';
      fetch('/api/apply',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({
        job:/breakfast/.test(location.pathname)?'breakfast':'front', page:location.pathname.indexOf('/b/')===0?'b':'a',
        band:band?band.value:'', want:want?want.value:'', name:nm, tel:tel, t:Date.now()-t0 })})
      .then(function(r){ if(!r.ok) throw new Error('send'); b.textContent=label; say('送信しました。ホテルからご連絡します。'); })
      .catch(function(){ busy=false; b.disabled=false; b.textContent=label; say('送信できませんでした。お電話でご連絡ください。'); });
    });
  }
})();

(function(){var tabs=document.querySelectorAll('.tabs [role="tab"]');[].forEach.call(tabs,function(t){t.addEventListener('click',function(){[].forEach.call(tabs,function(o){o.setAttribute('aria-selected',o===t?'true':'false')});[].forEach.call(document.querySelectorAll('.panel'),function(p){p.hidden=p.id!==t.getAttribute('aria-controls')})})})})();
