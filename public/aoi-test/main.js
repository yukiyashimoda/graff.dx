// あおいシリーズ 求人LP（介護デモを写したもの）：ふわっと出る・シフトの切りかえ・スタッフを横に送る・応募フォーム（送信はつないでいない）
(function(){
  var els=document.querySelectorAll('.rv');
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){
      es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } });
    },{rootMargin:'0px 0px -8% 0px'});
    [].forEach.call(els,function(el){ io.observe(el); });
  } else { [].forEach.call(els,function(el){ el.classList.add('in'); }); }


  // 並んだカードは時間差で出す
  [].forEach.call(document.querySelectorAll('.tiles, .joblist, .feats, .nums'),function(g){
    [].forEach.call(g.children,function(c,i){ c.style.setProperty('--i', i % 4); });
  });

  // 写真のブロブはスクロールに少し遅れてついてくる
  if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches){
    var px=document.querySelectorAll('.feat-pic, .fac-pic, .hero-sub');
    [].forEach.call(px,function(el,i){ el.classList.add('px'); el.dataset.k = (i % 2 ? 0.025 : -0.02); });
    var tick=false;
    var move=function(){
      var vh=window.innerHeight;
      [].forEach.call(px,function(el){
        var r=el.getBoundingClientRect(); if(r.bottom<0||r.top>vh) return;
        var d=(r.top + r.height/2 - vh/2) * parseFloat(el.dataset.k);
        el.style.transform='translate3d(0,'+d.toFixed(1)+'px,0)';
      });
      tick=false;
    };
    window.addEventListener('scroll',function(){ if(!tick){ tick=true; requestAnimationFrame(move); } },{passive:true});
    move();
  }

  // スマホの下の固定ナビ：応募フォームが見えている間は隠す
  var bar=document.querySelector('.sp-bar'), entry=document.getElementById('entry');
  if(bar && entry && 'IntersectionObserver' in window){
    new IntersectionObserver(function(es){ bar.classList.toggle('off', es[0].isIntersecting); },{rootMargin:'0px 0px -30% 0px'}).observe(entry);
  }

  // シフトの切りかえ
  var tabs=document.querySelectorAll('[role="tab"]');
  [].forEach.call(tabs,function(t){
    t.addEventListener('click',function(){
      [].forEach.call(tabs,function(o){ o.setAttribute('aria-selected', o===t ? 'true' : 'false'); });
      [].forEach.call(document.querySelectorAll('[role="tabpanel"]'),function(p){
        var on = p.id === t.getAttribute('aria-controls');
        p.hidden = !on; p.classList.remove('show'); if(on){ void p.offsetWidth; p.classList.add('show'); }
      });
    });
  });

  // インタビューを横に送る
  var track=document.querySelector('.track');
  if(track){
    var step=function(d){ var c=track.querySelector('.iv'); if(!c) return; track.scrollBy({left:d*(c.offsetWidth+16),behavior:'smooth'}); };
    var p=document.querySelector('.ctrl .prev'), n=document.querySelector('.ctrl .next');
    if(p) p.addEventListener('click',function(){ step(-1); });
    if(n) n.addEventListener('click',function(){ step(1); });
  }

  // 「募集中の職種」から押したら、その職種の募集要項を開く
  [].forEach.call(document.querySelectorAll('.quick a'),function(a){
    a.addEventListener('click',function(){ var d=document.querySelector(a.getAttribute('href')); if(d && d.tagName==='DETAILS') d.open=true; });
  });

  var form=document.querySelector('form.form');
  if(form){ form.addEventListener('submit',function(ev){ ev.preventDefault(); var d=form.querySelector('.done'); if(d) d.hidden=false; }); }
})();
