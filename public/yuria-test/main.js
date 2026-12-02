(function(){
  // 出てくる動き
  var els=document.querySelectorAll('.rv');
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('on');io.unobserve(e.target)}})},{rootMargin:'0px 0px -12% 0px'});
    els.forEach(function(e){io.observe(e)});
  }else{els.forEach(function(e){e.classList.add('on')})}

  // 背景の色：読んでいる章に合わせて、画面に固定した層の色を変える
  var COLORS={white:'#ffffff',pale:'#eaf6fc',sky:'#5ab8e6'};
  var secs=[].slice.call(document.querySelectorAll('[data-bg]'));
  var root=document.documentElement, cur='';
  function update(){
    var line=window.innerHeight*0.55, key='white';
    for(var i=0;i<secs.length;i++){
      if(secs[i].getBoundingClientRect().top<=line) key=secs[i].getAttribute('data-bg');
    }
    if(key===cur) return;
    cur=key;
    root.style.setProperty('--stage',COLORS[key]);
    document.body.classList.toggle('on-sky',key==='sky');
  }
  var tick=false;
  window.addEventListener('scroll',function(){if(!tick){tick=true;requestAnimationFrame(function(){tick=false;update()})}},{passive:true});
  window.addEventListener('resize',update);
  update();

  // 表紙の写真を順に切り替える
  var sl=[].slice.call(document.querySelectorAll('.slides .ph'));
  if(sl.length>1&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches){
    var k=0;
    setInterval(function(){sl[k].classList.remove('on');k=(k+1)%sl.length;sl[k].classList.add('on')},5000);
  }
})();
