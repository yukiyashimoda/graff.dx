(function(){
  var root=document.documentElement;

  // 最初の画面の写真を読み込んでから、ローディングを消して最初の画面を出す
  var t0=Date.now(), done=false;
  function go(){ if(done) return; done=true; setTimeout(function(){ root.classList.add('ready'); }, Math.max(0,500-(Date.now()-t0))); }
  var pics=[].slice.call(document.querySelectorAll('.collage img, .jhero img'));
  if(pics.length){
    var left=pics.length;
    pics.forEach(function(img){ if(img.complete) { if(--left===0) go(); } else { img.addEventListener('load',function(){ if(--left===0) go(); }); img.addEventListener('error',function(){ if(--left===0) go(); }); } });
    setTimeout(go,5000);
  } else go();


  // セクションの区切りを、函館の海をイメージしたゆるやかな波にする
  // 波は幅480の1周期を、画面の幅に合わせて同じ形のまま繰り返す（引き伸ばさない）。英字も実寸で置く。
  (function(){
    var main=document.querySelector('main'); if(!main) return;
    function bg(e){ var c=getComputedStyle(e).backgroundColor; return (c==='rgba(0, 0, 0, 0)'||c==='transparent') ? 'rgb(255, 255, 255)' : c; }
    function light(c){ var m=c.match(/\d+/g); if(!m) return false; var r=+m[0],g=+m[1],bl=+m[2]; return !(r===255&&g===255&&bl===255) && (r+g+bl)/3>190; }
    // 1周期（左端と右端の高さが同じ）: [始点のy, [c1x,c1y,c2x,c2y,x,y]...]
    var periods=[[30,[[80,58,160,2,240,26],[320,50,400,8,480,30]]],[26,[[70,4,150,54,240,32],[330,10,410,52,480,26]]],[32,[[90,8,170,50,250,28],[330,6,410,46,480,32]]]];
    function r(n){ return Math.round(n*10)/10; }
    function wavePath(pi,W,s,dy){
      var p=periods[pi], d='M0,'+r(p[0]*s+dy), n=Math.ceil(W/(480*s))+1;
      for(var k=0;k<n;k++) p[1].forEach(function(c){ d+=' C'+r((c[0]+480*k)*s)+','+r(c[1]*s+dy)+' '+r((c[2]+480*k)*s)+','+r(c[3]*s+dy)+' '+r((c[4]+480*k)*s)+','+r(c[5]*s+dy); });
      return {d:d, end:r(480*n*s)};
    }
    main.querySelectorAll('.ghostwave').forEach(function(gw){ gw.parentNode.dataset.gw=gw.textContent.trim(); gw.parentNode.removeChild(gw); });
    function build(){
      [].slice.call(main.querySelectorAll(':scope > .wave')).forEach(function(w){ w.parentNode.removeChild(w); });
      var W=main.clientWidth, s = W>=1024 ? 1.5 : (W>=768 ? 1.2 : W/480), H=Math.round(60*s);
      var kids=[].slice.call(main.children).filter(function(e){ return e.offsetHeight>0 && !e.classList.contains('wave') && !e.classList.contains('bridge') && !e.classList.contains('spec2') && !e.classList.contains('st-next2') && !e.classList.contains('st-bar'); });
      for(var i=1;i<kids.length;i++){
        var a=kids[i-1], b=kids[i];
        // この人の仕事・次のストーリーのblobの上下には波を入れない
        var pv=b.previousElementSibling; if(pv && (pv.classList.contains('spec2') || pv.classList.contains('st-next2'))) continue;
        var ca=bg(a), cb=bg(b), wp=wavePath(i%periods.length,W,s,0), d=wp.d, E=wp.end;
        var w=document.createElement('div'); w.className='wave'; w.setAttribute('aria-hidden','true'); w.style.height=H+'px';
        // 次の章の背景の英字は、この波と同じ曲線に沿わせて、波のすぐ下に置く
        var word=b.dataset.gw||'';
        var kk=b.querySelector('.kicker'), off=Math.max(0,Math.round(kk ? kk.getBoundingClientRect().left-main.getBoundingClientRect().left : W*.03));
        var fs = W>=1024 ? Math.min(104,Math.max(86,W*.08333)) : (W>=768 ? 80 : 56);
        var txt = word ? '<path id="wv'+i+'" d="'+wavePath(i%periods.length,W,s,fs*.8).d+'" fill="none"/><text class="wavetext"><textPath href="#wv'+i+'" startOffset="'+off+'">'+word+'</textPath></text>' : '';
        var open='<svg viewBox="0 0 '+W+' '+H+'" width="'+W+'" height="'+H+'">';
        var line='<path d="'+d+'" fill="none" stroke="#2c3e78" stroke-width="1.2" stroke-opacity=".45"/>';
        w.style.background=ca;
        if(ca===cb) w.innerHTML=open+line+txt+'</svg>';
        else w.innerHTML=open+'<path d="'+d+' L'+E+','+H+' L0,'+H+' Z" fill="'+cb+'"/>'+txt+'</svg>';
        if(b.classList.contains('wavecut')){ w.classList.add('onphoto-top'); w.style.marginBottom=(-H)+'px'; w.innerHTML=open+'<path d="'+d+' L'+E+',0 L0,0 Z" fill="'+ca+'"/>'+line+txt+'</svg>'; }
        if(a.classList.contains('wavecut')){ w.classList.add('onphoto-bottom'); w.style.marginTop=(-H)+'px'; }
        // 水色の側だけに紙の質感を重ねる（波の形で切り抜く）
        var la=light(ca), lb=light(cb) && !b.classList.contains('wavecut');
        if(a.classList.contains('wavecut')) la=false;
        if(la||lb){
          var shape = (la&&lb) ? 'M0,0 L'+W+',0 L'+W+','+H+' L0,'+H+' Z' : (la ? d+' L'+E+',0 L0,0 Z' : d+' L'+E+','+H+' L0,'+H+' Z');
          var m='url("data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+W+' '+H+'" width="'+W+'" height="'+H+'"><path d="'+shape+'"/></svg>')+'")';
          var pp=document.createElement('i'); pp.className='paper';
          pp.style.webkitMaskImage=m; pp.style.maskImage=m; pp.style.webkitMaskSize='100% 100%'; pp.style.maskSize='100% 100%';
          w.appendChild(pp);
        }
        // 次の章が水色なら、背景の英字を少しだけ濃くして質感に埋もれないようにする
        if(word && light(cb)){ var wt=w.querySelector('.wavetext'); if(wt) wt.style.fill='#cfd8e6'; }
        b.parentNode.insertBefore(w,b);
      }
    }
    build();
    var lastW=main.clientWidth, t;
    window.addEventListener('resize',function(){ clearTimeout(t); t=setTimeout(function(){ if(main.clientWidth!==lastW){ lastW=main.clientWidth; build(); } },150); });
  })();

  // 表紙の写真と、ととのいスペースの写真だけ、少しゆっくり動かす
  (function(){
    var els=[].slice.call(document.querySelectorAll('[data-px]'));
    if(!els.length || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
    var ticking=false;
    function upd(){
      ticking=false; var vh=window.innerHeight;
      els.forEach(function(el){
        var r=el.getBoundingClientRect(); if(r.bottom<-50 || r.top>vh+50) return;
        var p=((r.top+r.height/2)-vh/2)/(vh/2+r.height/2); p=Math.max(-1,Math.min(1,p));
        var img=el.querySelector('img'); if(img) var dir=parseFloat(el.getAttribute('data-px'))||1; img.style.transform='translate3d(0,'+(dir*p*r.height*0.07).toFixed(1)+'px,0)';
      });
    }
    function on(){ if(!ticking){ ticking=true; requestAnimationFrame(upd); } }
    window.addEventListener('scroll',on,{passive:true}); window.addEventListener('resize',on); upd();
  })();


  // 右上のメニューボタンとサイドメニュー（全ページ共通）
  (function(){
    var mask="url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Cpath d='M50,3 C70,1 92,10 96,32 C100,52 99,72 86,87 C72,100 48,100 30,95 C12,89 1,72 3,50 C5,28 26,5 50,3 Z'/%3E%3C/svg%3E\")";
    var apply=(document.querySelector('.sticky .g')||{}).getAttribute ? document.querySelector('.sticky .g').getAttribute('href') : '#apply';
    var btn=document.createElement('button');
    btn.className='mnu-btn'; btn.type='button'; btn.setAttribute('aria-label','メニューを開く'); btn.setAttribute('aria-expanded','false'); btn.setAttribute('aria-controls','mnu');
    btn.innerHTML='<span>Menu</span>'; btn.style.webkitMaskImage=mask; btn.style.maskImage=mask;
    var wrap=document.createElement('div'); wrap.className='mnu'; wrap.id='mnu'; wrap.setAttribute('aria-hidden','true');
    wrap.innerHTML='<div class="mnu-dim"></div><nav class="mnu-panel" aria-label="サイトメニュー">'
      +'<button class="mnu-x" type="button" aria-label="メニューを閉じる">×</button>'
      +'<a class="mnu-top" href="./">採用情報トップ</a>'
      +'<p class="mnu-h">募集している仕事</p><a href="breakfast">朝食担当スタッフ</a><a href="front">フロントスタッフ</a>'
      +'<p class="mnu-h">働く人のストーリー</p><a href="story/satomi">さとみさん<small>朝食担当</small></a><a href="story/yui">ゆいさん<small>早朝フロント</small></a><a href="story/kenta">けんたさん<small>日勤フロント</small></a><a href="story/takumi">たくみさん<small>夜勤フロント</small></a>'
      +'<p class="mnu-h">応募について</p><a href="./#flow">応募から働き始めるまで・よくある質問</a>'
      +'<div class="mnu-cta"><a class="g" href="'+apply+'">応募する</a><a class="t" href="tel:0138303030">電話する</a></div>'
      +'</nav>';
    document.body.appendChild(wrap); document.body.appendChild(btn);
    function set(open){
      root.classList.toggle('mnu-open',open); wrap.setAttribute('aria-hidden',open?'false':'true');
      btn.setAttribute('aria-expanded',open?'true':'false');
      if(open){ var x=wrap.querySelector('.mnu-x'); setTimeout(function(){ x.focus(); },50); } else { btn.focus({preventScroll:true}); }
    }
    btn.addEventListener('click',function(){ set(!root.classList.contains('mnu-open')); });
    wrap.querySelector('.mnu-x').addEventListener('click',function(){ set(false); });
    wrap.querySelector('.mnu-dim').addEventListener('click',function(){ set(false); });
    [].forEach.call(wrap.querySelectorAll('a'),function(a){ a.addEventListener('click',function(){ root.classList.remove('mnu-open'); wrap.setAttribute('aria-hidden','true'); btn.setAttribute('aria-expanded','false'); }); });
    document.addEventListener('keydown',function(e){ if(e.key==='Escape' && root.classList.contains('mnu-open')) set(false); });
  })();

  // 読み進めると、各部分が静かに出る
  var rv=document.querySelectorAll('.rv');
  if(!('IntersectionObserver' in window)){ [].forEach.call(rv,function(e){ e.classList.add('in'); }); }
  else{
    var io=new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } }); },{ rootMargin:'0px 0px -8% 0px' });
    [].forEach.call(rv,function(e){ io.observe(e); });
  }

  // 最初の画面が見えている間は、下の固定ボタンを隠す
  var first=document.querySelector('[data-first]'), bar=document.querySelector('.sticky');
  if(first && bar && 'IntersectionObserver' in window){
    new IntersectionObserver(function(e){ bar.classList.toggle('hide', e[0].isIntersecting); },{ threshold:0.15 }).observe(first);
  } else if(bar){ bar.classList.remove('hide'); }

  // 時間帯の切り替え
  var tabs=document.querySelectorAll('[role="tab"]');
  [].forEach.call(tabs,function(t){
    t.addEventListener('click',function(){
      [].forEach.call(tabs,function(o){ o.setAttribute('aria-selected', o===t ? 'true' : 'false'); });
      [].forEach.call(document.querySelectorAll('[role="tabpanel"]'),function(p){
        var on = p.id === t.getAttribute('aria-controls');
        p.hidden = !on; p.classList.remove('show'); if(on){ void p.offsetWidth; p.classList.add('show'); }
      });
      var sel=document.querySelector('input[name="band"][value="'+t.dataset.band+'"]'); if(sel) sel.checked=true;
    });
  });

  // トップの「時間帯から探す」から来たら、その時間帯を開く
  if(location.hash){ var t=document.getElementById(location.hash.slice(1)); if(t && t.getAttribute('role')==='tab'){ t.click(); } }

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
