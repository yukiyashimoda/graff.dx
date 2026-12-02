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

  // 背景の色：読んでいる章に合わせて、画面に固定した層の色を変える
  var COLORS = {white:'#ffffff', pale:'#eaf6fc', sky:'#5ab8e6'};
  var secs = [].slice.call(document.querySelectorAll('[data-bg]'));
  var root = document.documentElement, cur = '';
  function stage(){
    var line = window.innerHeight*0.55, key = 'white';
    for(var i=0;i<secs.length;i++){ if(secs[i].getBoundingClientRect().top <= line) key = secs[i].getAttribute('data-bg'); }
    if(key === cur) return;
    cur = key;
    root.style.setProperty('--stage', COLORS[key]);
    body.classList.toggle('on-sky', key === 'sky');
  }

  // 視差：形の中の写真だけを、スクロールより少し遅く動かす
  var wins = reduce ? [] : [].slice.call(document.querySelectorAll('.blob .win'));
  function parallax(){
    var vh = window.innerHeight;
    for(var i=0;i<wins.length;i++){
      var r = wins[i].getBoundingClientRect();
      if(r.bottom < -100 || r.top > vh + 100) continue;
      var t = (r.top + r.height/2 - vh/2) / vh;          // 画面の中心で0
      t = Math.max(-1, Math.min(1, t));
      wins[i].style.setProperty('--py', (-t * r.height * 0.055).toFixed(1) + 'px');
    }
  }

  var tick = false;
  function frame(){ tick = false; stage(); parallax(); }
  window.addEventListener('scroll', function(){ if(!tick){ tick = true; requestAnimationFrame(frame); } }, {passive:true});
  window.addEventListener('resize', frame);
  frame();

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
})();
