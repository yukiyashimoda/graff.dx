(function(){
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var body = document.body;

  // 表紙の題字は読みこみ後に出す
  requestAnimationFrame(function(){ body.classList.add('ready'); });

  // 文字：中の要素を少しずつずらして出す（中に要素がなければ自分を動かす）
  var rvs = [].slice.call(document.querySelectorAll('.rv'));
  rvs.forEach(function(el){
    var kids = [].slice.call(el.children);
    if(!kids.length){ el.classList.add('rv-self'); return; }
    kids.forEach(function(k,i){ k.style.setProperty('--i', Math.min(i,6)); });
  });

  // 写真：読みこみが終わってから形の中で開く
  var rvis = [].slice.call(document.querySelectorAll('.rvi'));
  function ready(img){
    if(!img) return Promise.resolve();
    var p = img.complete && img.naturalWidth ? Promise.resolve() : new Promise(function(res){ img.addEventListener('load',res,{once:true}); img.addEventListener('error',res,{once:true}); });
    return p.then(function(){ return img.decode ? img.decode().catch(function(){}) : null; });
  }
  function showBlob(b){
    var img = b.querySelector('.ph.on') || b.querySelector('.ph');
    if(img && img.loading === 'lazy') img.loading = 'eager';
    ready(img).then(function(){ requestAnimationFrame(function(){ b.classList.add('on'); }); });
  }

  if('IntersectionObserver' in window && !reduce){
    var io = new IntersectionObserver(function(es){
      es.forEach(function(e){
        if(!e.isIntersecting) return;
        io.unobserve(e.target);
        if(e.target.classList.contains('rvi')) showBlob(e.target);
        else e.target.classList.add('on');
      });
    },{rootMargin:'0px 0px -10% 0px'});
    rvs.forEach(function(e){ io.observe(e); });
    rvis.forEach(function(e){ io.observe(e); });
    // 写真は画面に近づいたら先に読みはじめる
    var pre = new IntersectionObserver(function(es){
      es.forEach(function(e){ if(e.isIntersecting){ pre.unobserve(e.target); var i=e.target.querySelector('img[loading="lazy"]'); if(i) i.loading='eager'; } });
    },{rootMargin:'600px 0px'});
    rvis.forEach(function(e){ pre.observe(e); });
  }else{
    rvs.concat(rvis).forEach(function(e){ e.classList.add('on'); });
  }

  // 背景の色：画面の55%の線を越えた章のうち、いちばん下の章の色にする（スクロールごとに測らない）
  var COLORS = {white:'#ffffff', pale:'#eaf6fc', sky:'#5ab8e6'};
  var secs = [].slice.call(document.querySelectorAll('[data-bg]'));
  var root = document.documentElement, cur = '', past = secs.map(function(){ return false; });
  function paint(){
    var key = 'white';
    for(var i=0;i<secs.length;i++){ if(past[i]) key = secs[i].getAttribute('data-bg'); }
    if(key === cur) return;
    cur = key;
    root.style.setProperty('--stage', COLORS[key]);
    body.classList.toggle('on-sky', key === 'sky');
  }
  if('IntersectionObserver' in window){
    // 上へ大きく広げた枠：章の上端が55%の線より上にあれば「越えた」
    var so = new IntersectionObserver(function(es){
      es.forEach(function(e){ past[secs.indexOf(e.target)] = e.isIntersecting; });
      paint();
    },{rootMargin:'100000px 0px -45% 0px'});
    secs.forEach(function(e){ so.observe(e); });
  }else{ paint(); }

  // 表紙の写真を順に切り替える
  [].slice.call(document.querySelectorAll('.slides')).forEach(function(box){
    var sl = [].slice.call(box.querySelectorAll('.ph'));
    if(sl.length < 2 || reduce) return;
    var k = 0;
    setInterval(function(){
      var n = (k+1) % sl.length;
      ready(sl[n]).then(function(){ sl[k].classList.remove('on'); sl[n].classList.add('on'); k = n; });
    }, 5000);
  });

  // メニューボタンとサイドバー
  var btn = document.querySelector('.mbtn'), drawer = document.getElementById('drawer');
  var scrim = document.querySelector('.scrim'), close = document.querySelector('.dx');
  if(btn && drawer){
    function setOpen(o){
      body.classList.toggle('dopen', o);
      btn.setAttribute('aria-expanded', o ? 'true' : 'false');
      drawer.setAttribute('aria-hidden', o ? 'false' : 'true');
      if(o) close.focus(); else btn.focus();
    }
    btn.addEventListener('click', function(){ setOpen(true); });
    close.addEventListener('click', function(){ setOpen(false); });
    scrim.addEventListener('click', function(){ setOpen(false); });
    document.addEventListener('keydown', function(e){ if(e.key === 'Escape' && body.classList.contains('dopen')) setOpen(false); });
    [].slice.call(drawer.querySelectorAll('a')).forEach(function(a){ a.addEventListener('click', function(){ setOpen(false); }); });
  }
  // サイドバーの店のカード：矢印で次の店へ、点で今の位置
  var row = document.querySelector('.drow'), arw = document.querySelector('.darw');
  if(row && arw){
    var cards = [].slice.call(row.children), dots = [].slice.call(document.querySelectorAll('.ddots i'));
    function idx(){ var w = cards[0].offsetWidth + 16; return Math.round(row.scrollLeft / w); }
    function mark(){ var i = row.scrollLeft >= row.scrollWidth - row.clientWidth - 4 ? dots.length-1 : Math.min(idx(), dots.length-1); dots.forEach(function(d,k){ d.classList.toggle('on', k === i); }); }
    arw.addEventListener('click', function(){
      var max = row.scrollWidth - row.clientWidth;
      var next = row.scrollLeft >= max - 4 ? 0 : cards[Math.min(idx()+1, cards.length-1)].offsetLeft - cards[0].offsetLeft;
      row.scrollTo({left: next, behavior: reduce ? 'auto' : 'smooth'});
    });
    row.addEventListener('scroll', function(){ requestAnimationFrame(mark); }, {passive:true});
    mark();
  }
  // トップの店舗：写真を止めたまま、読んでいる店の写真に切り替える
  var stk = document.querySelector('.stk');
  if(stk && 'IntersectionObserver' in window){
    var sp = [].slice.call(stk.querySelectorAll('.stk-pic .pic')), sa = [].slice.call(stk.querySelectorAll('.stk-txt>.spread'));
    var so2 = new IntersectionObserver(function(es){
      es.forEach(function(e){ if(e.isIntersecting){ var k = sa.indexOf(e.target); sp.forEach(function(p,j){ p.classList.toggle('on', j === k); }); } });
    },{rootMargin:'-45% 0px -45% 0px'});
    sa.forEach(function(a){ so2.observe(a); });
  }
})();
