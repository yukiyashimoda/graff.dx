(() => {
  const byId = id => document.getElementById(id);
  const wheel = byId('wheel'), stage = byId('stage'), info = byId('info');
  const toggle = byId('search'), input = byId('filter');
  const desktop = matchMedia('(min-width:1024px)');
  const reduced = matchMedia('(prefers-reduced-motion:reduce)');
  const normalize = s => s.normalize('NFKC').toLowerCase().replace(/\s/g, '');
  const artists = [...document.querySelectorAll('#list .ac')].map((item, i) => {
    const img = item.querySelector('img');
    const heading = item.querySelector('h2');
    const name = heading.textContent;
    const role = item.querySelector('.ac-role')?.textContent || '';
    const button = document.createElement('button');
    button.textContent = name;
    heading.replaceChildren(button);
    button.onclick = () => { setList(false); show(i); info.focus({preventScroll:true}); };
    const photo = document.createElement('button');
    photo.className = 'av';
    photo.setAttribute('aria-label', name);
    photo.append(img.cloneNode());
    photo.onclick = e => {
      if (e.detail && suppressClick) return;
      if (i !== current) show(i);
    };
    stage.append(photo);
    return {item, photo, name, role, key:img.src.split('/').pop().split('.')[0],
      keywords:normalize(name + role + img.src.split('/').pop().split('.')[0].replace(/-/g,''))};
  });
  const total = artists.length;
  byId('progress').max = total;
  byId('count').textContent = total;
  info.tabIndex = -1;
  let current = 0, drag, suppressClick = false;
  function render(offset = 0) {
    artists.forEach(({photo}, i) => {
      const d = ((i - current + total + Math.floor(total / 2)) % total) - Math.floor(total / 2) + offset;
      const a = Math.abs(d);
      const active = i === current;
      photo.setAttribute('aria-current', active);
      photo.setAttribute('aria-hidden', a > 1);
      photo.tabIndex = !active && a <= 1 ? 0 : -1;
      photo.style.pointerEvents = a <= 1 ? 'auto' : 'none';
      photo.style.zIndex = Math.round(10 - a * 3);
      photo.style.opacity = Math.max(0, Math.min(1, 2 - a));
      photo.style.setProperty('--d', Math.max(-2,Math.min(d,2)));
      photo.style.setProperty('--scale', 1 - .66 * Math.min(a,1));
      photo.style.setProperty('--radius', (21 + 29 * Math.min(a,1)) + '%');
    });
  }
  function show(i, updateURL = true) {
    current = (i + total) % total;
    const artist = artists[current];
    if (stage.contains(document.activeElement)) byId('next').focus({preventScroll:true});
    render();
    const title = document.createElement('h2');
    title.textContent = artist.name;
    info.replaceChildren(title);
    for (const field of ['role','bio','links']) {
      const source = artist.item.querySelector('.ac-' + field);
      if (!source) continue;
      const node = source.cloneNode(true);
      node.className = 'info__' + field;
      info.append(node);
    }
    window.oneartPhrase(info);
    info.scrollTop = 0;
    byId('current').textContent = String(current + 1).padStart(2,'0');
    byId('progress').value = current + 1;
    document.title = artist.name + '｜参加アーティスト｜ONEART';
    if (updateURL) history.replaceState(null,'','#' + artist.key);
    window.scrollTo(0,0);
    if (!reduced.matches) [...info.children].forEach((el,n) => {
      el.animate([{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'none'}],
        {delay:80+n*48,duration:350,easing:'ease-out',fill:'backwards'});
    });
  }
  function fromURL() {
    setList(false);
    show(Math.max(0,artists.findIndex(a => a.key === location.hash.slice(1))),false);
  }
  function setList(on) {
    document.body.classList.toggle('is-list',on);
    toggle.setAttribute('aria-expanded',on);
    toggle.querySelector('b').textContent = on ? '閉じる' : '一覧';
    wheel.classList.toggle('ready',!on);
    window.scrollTo(0,0);
  }
  function filter() {
    const term = normalize(input.value);
    let count = 0;
    for (const artist of artists) {
      artist.item.hidden = !artist.keywords.includes(term);
      if (!artist.item.hidden) count++;
    }
    byId('count2').textContent = count + ' / ' + total;
    byId('empty').hidden = count > 0;
  }
  input.oninput = filter;
  toggle.onclick = () => setList(!document.body.classList.contains('is-list'));
  byId('next').onclick = () => show(current + 1);
  byId('prev').onclick = () => show(current - 1);
  window.addEventListener('hashchange',fromURL);
  document.addEventListener('keydown',e => {
    if (document.body.classList.contains('is-list')) {
      if (e.key === 'Escape' && !input.value) {setList(false); toggle.focus();}
      return;
    }
    if (e.repeat) return;
    if (e.altKey || e.metaKey || e.ctrlKey) return;
    const keys = {ArrowLeft:-1,ArrowRight:1};
    if (desktop.matches && !info.contains(e.target)) Object.assign(keys,{ArrowUp:-1,ArrowDown:1});
    if (keys[e.key]) {e.preventDefault();show(current + keys[e.key]);}
  });

  // 指を離すまで選択を確定せず、1ジェスチャーを前後1人に限定する。
  wheel.addEventListener('pointerdown',e => {
    if (!e.isPrimary) return;
    suppressClick = false;
    if (e.button || e.target.closest('a,.pager') ||
        (desktop.matches && !stage.contains(e.target))) return;
    drag = {id:e.pointerId,x:e.clientX,y:e.clientY,amount:0,started:performance.now()};
  });
  window.addEventListener('pointermove',e => {
    if (!drag || e.pointerId !== drag.id) return;
    const x = e.clientX - drag.x, y = e.clientY - drag.y;
    const delta = desktop.matches ? y : x;
    if (!suppressClick) {
      if (Math.max(Math.abs(x),Math.abs(y)) < 8) return;
      if (Math.abs(delta) < Math.abs(desktop.matches ? x : y)) {drag=null;return;}
      wheel.setPointerCapture(e.pointerId);
      suppressClick = true;
      wheel.classList.add('dragging');
    }
    drag.amount = delta;
    if (!reduced.matches) render(Math.max(-1,Math.min(1,delta / (stage.clientHeight * .8))));
  });
  function release(e) {
    if (!drag || e.pointerId !== drag.id) return;
    const {amount,started} = drag;
    drag = null;
    wheel.classList.remove('dragging');
    const threshold = performance.now()-started < 250 ? 26 : 50;
    if (e.type === 'pointerup' && Math.abs(amount) >= threshold) show(current - Math.sign(amount));
    else render();
  }
  window.addEventListener('pointerup',release);
  window.addEventListener('pointercancel',release);
  let sum=0, last=0, sent=false;
  wheel.addEventListener('wheel',e => {
    if (!desktop.matches || e.ctrlKey || Math.abs(e.deltaX)>Math.abs(e.deltaY) ||
        (info.contains(e.target) && info.scrollHeight>info.clientHeight)) return;
    e.preventDefault();
    const now=performance.now();
    if (now-last>160) {sum=0;sent=false;}
    last=now;
    sum+=e.deltaY*(e.deltaMode ? 20 : 1);
    if (!sent && Math.abs(sum)>=40) {show(current+Math.sign(sum));sent=true;}
  },{passive:false});
  filter();
  fromURL();
})();
