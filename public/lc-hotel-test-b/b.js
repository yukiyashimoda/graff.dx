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
  if(dock && 'IntersectionObserver' in window){
    var seen={hero:true, apply:false};
    var ob=new IntersectionObserver(function(es){ es.forEach(function(e){ seen[e.target===hero?'hero':'apply']=e.isIntersecting; }); dock.classList.toggle('off', seen.hero||seen.apply); },{rootMargin:'0px 0px -20% 0px'});
    ob.observe(hero); ob.observe(apply);
  } else if(dock) dock.classList.remove('off');

  var form=document.querySelector('form.form');
  if(form) form.addEventListener('submit',function(ev){ ev.preventDefault(); var d=form.querySelector('.done'); if(d) d.hidden=false; });
})();

(function(){var tabs=document.querySelectorAll('.tabs [role="tab"]');[].forEach.call(tabs,function(t){t.addEventListener('click',function(){[].forEach.call(tabs,function(o){o.setAttribute('aria-selected',o===t?'true':'false')});[].forEach.call(document.querySelectorAll('.panel'),function(p){p.hidden=p.id!==t.getAttribute('aria-controls')})})})})();
