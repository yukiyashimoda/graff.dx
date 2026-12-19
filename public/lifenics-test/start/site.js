'use strict';
const jobs=[
{
name:'現場作業員',hero:'welcome',alt:'グータッチをする先輩のイメージ',point:[.54,.77],title:['初日から、','ひとりじゃない。'],tap:'グータッチで初日へ',welcome:'よろしく！',
stats:[['年収','<strong>350〜480</strong>万円'],['休日','完全週休<strong>2</strong>日'],['残業','なし']],
shot:'start/first.webp',shotAlt:'先輩と一緒に片付けをするイメージ',caption:'DAY 01',label:'現場作業員 ｜ 経験・資格不問',heading:'先輩と一緒に、<br>片付けから。',body:'ビルやマンションの改修・解体は3〜5人の班で進めます。先輩の作業を手伝いながら、内装材の撤去や外壁の改修を覚えていきます。',
future:'いつかは班をまとめる職長や、現場管理者へ。',bg:'7mtBqZo5G6I.webp'
},
{
name:'消防設備点検・工事スタッフ',hero:'panel',alt:'消防設備の受信機を点検するイメージ',point:[.255,.55],title:['10万㎡超の','施設も、現場に。'],tap:'担当する現場を見る',welcome:'設備室へ。',
stats:[['月給','<strong>30〜50</strong>万円'],['休日','土日祝'],['工事経験','<strong>3</strong>年以上']],
shot:'img/f16442680.webp',shotAlt:'設備室で働くイメージ',caption:'100,000㎡+',label:'病院・大学・大型商業施設',heading:'受信機の先に、<br>建物全体がある。',body:'自動火災報知設備の新設や受信機交換の経験を、消防設備の工事・点検に活かせます。建築設備の点検も担当し、延べ面積10万㎡を超える施設に入ることもあります。',
future:'消防設備の工事経験を、建築設備の点検にも。',bg:'fpipe.jpg'
}];
const $=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s)),hero=$('#hero'),touch=$('#touch'),reduce=matchMedia('(prefers-reduced-motion: reduce)');
let role=0,timer,resetTimer;
function go(el){el.scrollIntoView({behavior:reduce.matches?'instant':'smooth',block:'start'})}
function aim(){
const w=hero.clientWidth,h=hero.clientHeight,fire=role===1,tall=w/h<1.5;
const [x,y]=jobs[role].point,ox=fire?(tall?.43:.5):.54,oy=fire?.39:.45;
const iw=Math.max(w,h*1.5),ih=iw/1.5;
$('.face').style.objectPosition=ox*100+'% '+oy*100+'%';
hero.style.setProperty('--x',(iw*x+(w-iw)*ox)+'px');
hero.style.setProperty('--y',(ih*y+(h-ih)*oy)+'px');
}
const highlights=[
  [
    ['入社祝い金','<b>10</b>万円','試用期間の満了後に支給'],
    ['作業服・道具','会社が貸与',''],
    ['出張時の宿泊費・食事代','全額会社負担','別途、1日1,000円の出張手当'],
    ['勤務時間','<b>8:00</b> 〜 <b>17:00</b>','休憩は午前30分・昼1時間・午後30分']
  ],
  [
    ['必要な資格','消防設備士 甲種4類<br>第二種電気工事士','両方必須。高卒以上・普通免許（AT限定可）'],
    ['自動火災報知設備の工事経験','<b>3</b>年以上','新設または受信機交換の工事が対象'],
    ['勤務時間','<b>8:00</b> 〜 <b>17:00</b>','休憩60分・土日祝休み'],
    ['有給休暇','<b>10</b>日','入社6か月後に付与']
  ]
];
const observePop = new IntersectionObserver((entries,observer)=>{
  let order=0;
  for(const item of entries){
    if(!item.isIntersecting) continue;
    const row=item.target;
    observer.unobserve(row);
    if(reduce.matches) continue;
    const delay=order++*105;
    row.animate([{transform:'translateY(22px)',opacity:0},{transform:'none',opacity:1}],
      {duration:330,delay,fill:'backwards',easing:'ease-out'});
    row.querySelector('strong').animate([
      {transform:'scale(.74) rotate(-3deg)'},{transform:'scale(1.055) rotate(1deg)',offset:.62},{transform:'none'}
    ],{duration:400,delay:delay+60,fill:'backwards',easing:'ease-out'});
  }
},{threshold:.24});
function showFacts(i){
  observePop.disconnect();
  const rows=highlights[i].map(([label,value,detail])=>{
    const line=document.createElement('div');
    line.className='fact';
    line.innerHTML='<span>'+label+'</span><strong>'+value+'</strong>'+(detail?'<small>'+detail+'</small>':'');
    observePop.observe(line);
    return line;
  });
  $('#highlights').replaceChildren(...rows);
}
function clearHit(){
clearTimeout(timer);clearTimeout(resetTimer);hero.classList.remove('hit');all('.spark').forEach(s=>s.remove());touch.removeAttribute('aria-disabled')
}
function selectJob(i,move){
clearHit();role=i;
const j=jobs[i];
$('.current small').textContent=i?'資格を活かす':'未経験から';
$('.current b').textContent=i?'消防設備点検・工事':'現場作業員';
$('#swap span').textContent=i?'現場作業員を見る':'消防設備の仕事を見る';
$('#swap img').src='start/'+jobs[1-i].hero+'.webp';
document.body.classList.toggle('fire',!!i);
$('.face').src='start/'+j.hero+'.webp';$('.face').alt=j.alt;aim();
$('h1').innerHTML='<span>'+j.title[0]+'</span><br><span>'+j.title[1]+'</span>';
$('#touch strong').textContent=j.tap;$('.boom b').textContent=j.welcome;
$('.stats').innerHTML=j.stats.map(([k,v])=>'<div><small>'+k+'</small>'+v+'</div>').join('');
$('.startphoto img').src=j.shot;$('.startphoto img').alt=j.shotAlt;$('.startphoto span').textContent=j.caption;
$('.firstcopy .label').textContent=j.label;$('.firstcopy h2').innerHTML=j.heading;$('.firstcopy p').textContent=j.body;
showFacts(i);
$('#future p').textContent=j.future;$('#future').style.setProperty('--bg','url("/lifenics-test/img/'+j.bg+'")');
$('.form select').selectedIndex=i;
$('.compare').prepend($(i?'#req02':'#req01'));
$('.underline').href='#req';
if(move){window.scrollTo(0,0);if(!reduce.matches)$('.shot').animate([{transform:'scale(1.12)',opacity:.35},{transform:'none',opacity:1}],{duration:480,easing:'ease-out'})}
}
touch.onclick=()=>{
if(hero.classList.contains('hit'))return;
if(reduce.matches){go($('#first'));return}
hero.classList.add('hit');touch.setAttribute('aria-disabled','true');
for(let i=0;i<28;i++){
const p=document.createElement('i'),a=i/28*Math.PI*2,l=hero.clientWidth*(.16+Math.random()*.32);
p.className='spark';p.style.background=['white','#ffdb46','#ffdb46','#111'][i%4];hero.append(p);
p.animate([{opacity:1,transform:'rotate('+i*13+'deg)'},{opacity:0,transform:'translate('+Math.cos(a)*l+'px,'+Math.sin(a)*l+'px) rotate('+i*41+'deg)'}],{duration:450+Math.random()*280,fill:'forwards',easing:'ease-out'});
}
timer=setTimeout(()=>{go($('#first'));resetTimer=setTimeout(clearHit,780)},680)
};
$('#swap').onclick=()=>selectJob(1-role,true);
new ResizeObserver(aim).observe(hero);
$('.cta').onclick=()=>clearHit();
all('.apply').forEach(button=>button.onclick=()=>{$('.form select').selectedIndex=button.closest('#req02')?1:0});
$('.submit').onclick=()=>$('.form p').textContent='デモのため、入力内容は送信されていません。';
selectJob(location.hash==='#req02'?1:0,false);
if(!reduce.matches){
const io=new IntersectionObserver(items=>items.forEach(({target,isIntersecting})=>{if(!isIntersecting)return;io.unobserve(target);target.animate([{translate:'0 34px',opacity:.1},{translate:'0 0',opacity:1}],{duration:580,easing:'cubic-bezier(.17,.8,.23,1)'})}),{threshold:.15});
all('.startphoto,.firstcopy,#future div').forEach(el=>io.observe(el))
}
