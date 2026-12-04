// ことりの灯（見本）：章がふわっと出る・シフトの切りかえ・応募フォーム（見本・送信しない）
(function(){
  // ふわっと出る
  var els=document.querySelectorAll('.rv,.rvi');
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){
      es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } });
    },{rootMargin:'0px 0px -8% 0px'});
    [].forEach.call(els,function(el){ io.observe(el); });
  } else { [].forEach.call(els,function(el){ el.classList.add('in'); }); }

  // シフトの切りかえ（LC五稜郭ホテルの時間帯の部品と同じ動き）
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

  // 応募フォーム（見本。送信はしない）
  var form=document.querySelector('form.form');
  if(form){ form.addEventListener('submit',function(ev){ ev.preventDefault(); var d=form.querySelector('.done'); if(d) d.hidden=false; }); }
})();
