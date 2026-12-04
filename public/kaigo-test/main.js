// ことりの灯 求人LP：ふわっと出る・シフトの切りかえ・インタビューを横に送る・応募フォーム（送信はまだつないでいない）
(function(){
  var els=document.querySelectorAll('.rv');
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){
      es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } });
    },{rootMargin:'0px 0px -8% 0px'});
    [].forEach.call(els,function(el){ io.observe(el); });
  } else { [].forEach.call(els,function(el){ el.classList.add('in'); }); }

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
