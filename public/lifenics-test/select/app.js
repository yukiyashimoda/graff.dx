'use strict';
const profiles=[
  {
    name:'現場作業員',theme:'field',type:'チームで動く実践タイプ',
    intro:'ビルやマンションの改修・解体を手がけます。内装を外す日も、外壁を直す日も、3〜5人の班で動きます。',
    traits:[['応募資格','学歴・経験・資格は不問'],['働き方','3〜5人のチーム'],['年収','350万〜480万円'],['勤務時間','8時〜17時・残業なし'],['休日','完全週休2日制']],
    headings:['初日にすること','次に覚えること'],
    descriptions:['先輩の作業を手伝いながら、現場を片付けるところから始めます。作業服や道具は会社から借りられます。','内装材や断熱材の撤去、建物の調査や点検を覚えていきます。経験を積めば、班をまとめる職長や現場管理者も目指せます。']
  },
  {
    name:'消防設備点検・工事',theme:'fire',type:'資格を活かす専門タイプ',
    intro:'病院や大学、大型商業施設で消防設備の点検・工事を担当します。延べ面積10万㎡を超える建物も仕事の舞台です。',
    traits:[['必要な資格','消防設備士甲種4類と第二種電気工事士'],['工事の経験','3年以上'],['月給','30万〜50万円'],['勤務時間','8時〜17時・休憩60分'],['休日','土曜・日曜・祝日']],
    headings:['担当する設備','応募に必要な経験'],
    descriptions:['消防設備の工事・点検に加えて、建築設備の点検にも携わります。','自動火災報知設備の新設、または受信機交換の工事経験が3年以上必要です。資格は2つとも必須で、高卒以上、普通免許（AT限定可）が条件です。']
  }
];
const $=s=>document.querySelector(s), list=s=>Array.from(document.querySelectorAll(s));
const players=list('.player'),bio=$('#profile'),portrait=$('.portrait img'),links=list('nav a'),select=$('select');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let chosen=0,busy=false;
function setProfile(index){
  chosen=index;
  const p=profiles[index];
  bio.className=p.theme;
  $('.about .eyebrow').textContent='JOB PROFILE　/　0'+(index+1);
  $('.about h2').textContent=p.name;
  $('.about strong').textContent=p.type;
  $('.about p').textContent=p.intro;
  portrait.src=players[index].querySelector('img').src;
  $('.skill dl').replaceChildren(...p.traits.map(([key,value])=>{
    const row=document.createElement('div'),dt=document.createElement('dt'),dd=document.createElement('dd');
    dt.textContent=key;dd.textContent=value;row.append(dt,dd);return row;
  }));
  list('.story h3').forEach((el,i)=>el.textContent=p.headings[i]);
  list('.story p').forEach((el,i)=>el.textContent=p.descriptions[i]);
  $('.compare').prepend($(index?'#req02':'#req01'));
  select.selectedIndex=index;
  players.forEach((el,i)=>el.setAttribute('aria-pressed',index===i));
}
function mark(){
  let target=links[0];
  for(const link of links){
    if($(link.hash).getBoundingClientRect().top<=innerHeight*.29)target=link;
  }
  if(scrollY+innerHeight>=document.documentElement.scrollHeight-4)target=links[4];
  for(const link of links){
    if(link===target)link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
  }
}
function move(hash,smooth=true){
  $(hash).scrollIntoView({block:'start',behavior:smooth&&!reduced.matches?'smooth':'instant'});
  if(location.hash!==hash)history.replaceState(null,'',hash);
}
async function pick(index){
  if(busy)return;
  busy=true;
  const img=players[index].querySelector('img');
  const start=img.getBoundingClientRect();
  setProfile(index);
  let clone;
  try{
    if(!reduced.matches){
      const peer=players[1-index];
      peer.animate([{opacity:1},{opacity:.36}],{duration:225});
      await img.animate([{transform:'scale(1)'},{transform:'scale(1.09,.88)',offset:.4},{transform:'translateY(-7%) scale(1.09)'}],{duration:220,easing:'ease-in'}).finished;
    }
    move('#profile',false);
    $('.about h2').focus({preventScroll:true});
    if(reduced.matches)return;
    const end=portrait.getBoundingClientRect();
    clone=img.cloneNode();
    Object.assign(clone.style,{position:'fixed',pointerEvents:'none',zIndex:'8',left:end.left+'px',top:end.top+'px',width:end.width+'px',height:end.height+'px',objectFit:'contain',objectPosition:'center bottom',transformOrigin:'center bottom'});
    document.body.append(clone);portrait.style.visibility='hidden';
    const dx=start.left+start.width/2-end.left-end.width/2,dy=start.bottom-end.bottom-start.height*.07;
    const scale=Math.min(start.width/img.naturalWidth,start.height/img.naturalHeight)/Math.min(end.width/img.naturalWidth,end.height/img.naturalHeight);
    $('.bio').animate([{clipPath:'circle(0% at '+(index?75:25)+'% 50%)'},{clipPath:'circle(130% at 50% 50%)'}],{duration:385,easing:'ease-out'});
    list('.about>*,.skill dl div').forEach((el,i)=>el.animate([{opacity:0,transform:'translateY(15px)'},{opacity:1,transform:'none'}],{duration:300,delay:145+i*48,fill:'backwards',easing:'ease-out'}));
    await clone.animate([{transform:'translate('+dx+'px,'+dy+'px) scale('+scale*1.09+')'},{transform:'translate(0,-12px) scale(1.08)',offset:.67},{transform:'scale(.99, .95)',offset:.87},{transform:'none'}],{duration:530,easing:'cubic-bezier(.18,.73,.23,1)'}).finished;
  }finally{clone?.remove();portrait.style.visibility='';busy=false}
}
players.forEach((b,i)=>b.onclick=()=>pick(i));
list('.apply').forEach(a=>a.onclick=()=>setProfile(a.closest('#req02')?1:0));
list('a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();move(a.hash)}));
select.onchange=()=>setProfile(select.selectedIndex);
$('.submit').onclick=()=>$('.form p').textContent='デモのため、入力内容は送信されていません。';
setProfile(location.hash==='#req02'?1:0);
window.addEventListener('scroll',mark,{passive:true});
window.addEventListener('resize',mark);
mark();
