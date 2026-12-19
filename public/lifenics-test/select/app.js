'use strict';
const profiles=[
  {
    name:'現場作業員',theme:'field',type:'仲間と動く実践タイプ',
    intro:'先輩の動きを見て、まずは自分でもやってみる。そんな覚え方が好きな人へ。3〜5人の班でビルやマンションを直したり、解体したりする仕事です。',
    annual:'年収 350万〜480万円',strengths:['声をかけ合う','手を動かす','先回りする'],
    dayAlt:'先輩と木材を片付ける現場作業員',
    day:[
      ['8:00','先輩の隣でスタート','まずは班の仲間と作業場所を確認。最初は片付けや、先輩の手伝いから覚えていきます。'],
      ['午前','今日は内装を外す日','先輩が外した内装材を集めて、種類ごとに分けます。午前の休憩は30分です。'],
      ['お昼','ひと息、1時間','午後に備えて昼休み。午後にも30分の休憩があります。'],
      ['午後','少し先が読めてくる','「次はどこを外しますか？」と先輩に聞きながら、材料を置く場所や運ぶ順番を考えます。'],
      ['17:00','今日の作業はここまで！','残業なし。勤務は8時から17時まで、休憩は合わせて2時間です。']
    ],
    goal:'教わる側から、<br>班をまとめる職長へ。',
    path:'たとえば、初めは先輩に「次は何をしますか？」と聞いていた自分が、今度は班の仲間に持ち場を伝える。さらに工程や人員の調整を担う現場管理者も目指せます。',
    licenses:[
      ['現場の段取りを学びたい','2級建築施工管理技士補','作業の順番や品質、安全をどう管理するかを学ぶ入口です。年度末に満17歳以上なら、実務経験がなくても第一次検定に挑戦できます。合格すると「技士補」です。','建設業振興基金','https://www.fcip-shiken.jp/ken2/'],
      ['解体を専門にしたい','解体工事施工技士','解体の計画から廃棄物の扱いまで、現場全体を見るための資格です。高校の指定学科以外を卒業した場合は、卒業後に解体工事の実務経験が4年6か月以上必要です。','全国解体工事業団体連合会','https://www.zenkaikouren.or.jp/engineer/about-test/']
    ],
    company:'仕事の外では、キャンプ場やゴルフ練習場も運営。現場作業員の福利厚生には、どちらの施設の利用も含まれています。'
  },
  {
    name:'消防設備点検・工事',theme:'fire',type:'小さな違いに気づく専門タイプ',
    intro:'「この表示、いつもと違うかも」。そんな気づきが活きる仕事です。病院や大学、大型商業施設で、消防設備の工事・点検と建築設備の点検を担当します。',
    annual:'年収換算 360万〜600万円',note:'掲載月給の12か月分',strengths:['違いを見つける','照らし合わせる','記録する'],
    dayAlt:'受信機の表示を確認し、点検票に記録する消防設備スタッフ',
    day:[
      ['8:00','今日の現場は病院','図面を広げて、点検するフロアと設備を確認します。'],
      ['午前','感知器と受信機を見比べる','感知器の反応が、受信機にどのように表示されるかを確認。場所と結果を記録します。'],
      ['お昼','60分の昼休み','午前の点検を終えたら、ここでいったん休憩です。'],
      ['午後','気づいたことを残す','点検の結果を見直し、修理や交換が必要な箇所をまとめます。工事を担当する日もあります。'],
      ['17:00','点検結果を共有して終業','勤務は8時から17時まで。土曜・日曜・祝日はお休みです。']
    ],
    goal:'火災を知らせる設備から、<br>火を消す設備へ。',
    path:'自動火災報知設備の工事経験を足がかりに、別の設備へ専門を広げる道があります。工事まで担いたいか、点検できる種類を増やしたいかで、次の資格を選べます。',
    licenses:[
      ['消火設備の工事もしたい','消防設備士 甲種第1類','屋内消火栓やスプリンクラーの工事・整備を扱える資格です。甲種第4類の免状があれば、別の類の甲種試験を受けられます。','消防試験研究センター','https://www.shoubo-shiken.or.jp/shoubou/guide.html'],
      ['点検の幅を広げたい','第1種消防設備点検資格者','消火器や泡消火設備など、主に機械系の設備を点検できます。第二種電気工事士の資格で受講できます。修了考査に合格後、免状の交付を申請します。','日本消防設備安全センター','https://www.fesc.or.jp/jukou/setsubi/kousyu/tebiki1.html']
    ],
    company:'点検の舞台には、延べ面積10万㎡を超える施設も。点検だけでなく工事も手がけるので、受信機の交換や新設で培った経験を活かせます。'
  }
];
const $=s=>document.querySelector(s), list=s=>Array.from(document.querySelectorAll(s));
const players=list('.player'),bio=$('#profile'),portrait=$('.portrait img'),links=list('nav a');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let chosen=-1,busy=false;
const routes=['field','fire'];
if('scrollRestoration' in history)history.scrollRestoration='manual';
const pop=new IntersectionObserver((items,watcher)=>{
  let n=0;
  for(const {target,isIntersecting} of items){
    if(!isIntersecting)continue;
    watcher.unobserve(target);
    if(!reduced.matches)target.animate([{transform:'translateY(22px) scale(.96)',opacity:.2},{transform:'translateY(-3px) scale(1.012)',opacity:1,offset:.72},{transform:'none'}],{duration:435,delay:80*n++,fill:'backwards',easing:'ease-out'});
  }
},{threshold:.12});
function setProfile(index){
  chosen=index;
  const p=profiles[index];
  bio.className=p.theme;
  $('.about .eyebrow').textContent='JOB PROFILE　/　0'+(index+1);
  $('.about h2').textContent=p.name;
  $('.about strong').textContent=p.type;
  $('.about p').textContent=p.intro;
  portrait.src=players[index].querySelector('img').src;
  $('.annual').textContent=p.annual;
  $('.source').textContent=p.note||'';
  $('.strengths').innerHTML=p.strengths.map(t=>'<span>'+t+'</span>').join('');
  $('.dayArt img').src='select/'+p.theme+'day.webp';
  $('.dayArt img').alt=p.dayAlt;
  $('.timeline').innerHTML=p.day.map(([time,title,body])=>
    '<li><b>'+time+'</b><div><h3>'+title+'</h3><p>'+body+'</p></div></li>').join('');
  $('.badgeHero img').src=portrait.src;
  $('.next h3').innerHTML=p.goal;
  $('.next p').textContent=p.path;
  $('.paths').innerHTML=p.licenses.map(([want,name,detail,org,url],i)=>
    '<section><span class="badge" aria-hidden="true">'+(i?'B':'A')+'</span><small>'+want+'</small><h3>'+name+'</h3><p>'+detail+'</p><a href="'+url+'" target="_blank" rel="noopener">'+org+' ↗</a></section>').join('');
  pop.disconnect();
  list('.timeline li,.paths section,.dayArt img,#company figure,.next').forEach(el=>pop.observe(el));
  $('#route').className=p.theme;
  $('#terms').replaceChildren($('#'+p.theme+'Terms').content.cloneNode(true));

  $('#company .branch').textContent=p.company;
  $('.applicant strong').textContent=p.name+(index?'スタッフ':'');
  document.title=p.name+'｜ライフニックス 採用情報（デモ）';
}
function mark(){
  if(chosen<0)return;
  let target=links[1];
  for(const link of links.slice(1)){
    if($(link.hash).getBoundingClientRect().top<=innerHeight*.29)target=link;
  }
  if(scrollY+innerHeight>=document.documentElement.scrollHeight-4)target=links.at(-1);
  for(const link of links){
    if(link===target)link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
  }
}
function render(index,hash='#profile'){
  const first=index===-1;
  document.body.classList.toggle('picking',first);
  $('#choose').hidden=!first;
  $('#route').hidden=first;
  $('nav').hidden=first;
  if(first){
    chosen=-1;
    document.title='仕事を選ぶ｜ライフニックス採用情報（デモ）';
    window.scrollTo(0,0);
    return;
  }
  if(chosen!==index)setProfile(index);
  if(hash==='#profile')window.scrollTo(0,0);
  else $(hash).scrollIntoView({block:'start',behavior:'instant'});
  mark();
}
function restore(){
  const [path,part]=location.hash.slice(1).split('/');
  const index=routes.indexOf(path);
  const hash=['day','future','req','company','apply'].includes(part)?'#'+part:'#profile';
  render(index,hash);
}
function move(hash){
  if(hash==='#choose'){
    history.pushState(null,'','#choose');
    render(-1);
    return;
  }
  if(chosen<0)return;
  history.replaceState(null,'','#'+routes[chosen]+'/'+hash.slice(1));
  const top=hash==='#profile'?0:window.scrollY+$(hash).getBoundingClientRect().top;
  window.scrollTo({top,behavior:reduced.matches?'instant':'smooth'});
}
async function pick(index){
  if(busy)return;
  busy=true;
  const img=players[index].querySelector('img');
  const start=img.getBoundingClientRect();
  const original=location.href;
  let clone;
  try{
    if(!reduced.matches){
      const peer=players[1-index];
      peer.animate([{opacity:1},{opacity:.36}],{duration:225});
      await img.animate([{transform:'scale(1)'},{transform:'scale(1.09,.88)',offset:.4},{transform:'translateY(-7%) scale(1.09)'}],{duration:220,easing:'ease-in'}).finished;
    }
    if(location.href!==original)return;
    history.pushState(null,'','#'+routes[index]+'/profile');
    render(index);
    $('.about h2').focus({preventScroll:true});
    if(reduced.matches)return;
    const end=portrait.getBoundingClientRect();
    clone=img.cloneNode();
    Object.assign(clone.style,{position:'fixed',pointerEvents:'none',zIndex:'8',left:end.left+'px',top:end.top+'px',width:end.width+'px',height:end.height+'px',objectFit:'contain',objectPosition:'center bottom',transformOrigin:'center bottom'});
    document.body.append(clone);portrait.style.visibility='hidden';
    const dx=start.left+start.width/2-end.left-end.width/2,dy=start.bottom-end.bottom-start.height*.07;
    const scale=Math.min(start.width/img.naturalWidth,start.height/img.naturalHeight)/Math.min(end.width/img.naturalWidth,end.height/img.naturalHeight);
    $('.bio').animate([{clipPath:'circle(0% at '+(index?75:25)+'% 50%)'},{clipPath:'circle(130% at 50% 50%)'}],{duration:385,easing:'ease-out'});
    list('.about>*').forEach((el,i)=>el.animate([{opacity:0,transform:'translateY(15px)'},{opacity:1,transform:'none'}],{duration:300,delay:145+i*48,fill:'backwards',easing:'ease-out'}));
    await clone.animate([{transform:'translate('+dx+'px,'+dy+'px) scale('+scale*1.09+')'},{transform:'translate(0,-12px) scale(1.08)',offset:.67},{transform:'scale(.99, .95)',offset:.87},{transform:'none'}],{duration:530,easing:'cubic-bezier(.18,.73,.23,1)'}).finished;
  }finally{clone?.remove();portrait.style.visibility='';busy=false}
}
players.forEach((b,i)=>b.onclick=()=>pick(i));
document.addEventListener('click',e=>{
  const a=e.target.closest('a[href^="#"]');
  if(a&&!e.metaKey&&!e.ctrlKey){e.preventDefault();move(a.hash)}
});
$('.submit').onclick=()=>$('.form p').textContent='デモのため、入力内容は送信されていません。';
window.addEventListener('popstate',restore);
window.addEventListener('scroll',mark,{passive:true});
window.addEventListener('resize',mark);
restore();
