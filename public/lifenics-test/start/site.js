'use strict';
const jobs=[
{
name:'現場作業員',hero:'welcome',alt:'グータッチをする先輩のイメージ',point:[.54,.77],title:['初日から、','ひとりじゃない。'],tap:'グータッチで初日へ',welcome:'よろしく！',
stats:[['年収','<strong>350〜480</strong>万円'],['休日','完全週休<strong>2</strong>日'],['残業','なし']],
shot:'start/first.webp',shotAlt:'先輩と一緒に片付けをするイメージ',caption:'DAY 01',label:'現場作業員 ｜ 経験・資格不問',heading:'最初の仕事は、<br>先輩と片付けから。',body:'ビルやマンションの改修・解体の現場で、3〜5人の班に入ります。まずは片付けや先輩の手伝いから。慣れてきたら、内装材や断熱材の撤去、外壁の改修にも携わります。',link:'入社前に気になること　↓',
question:'正直、ここが<br>気になりませんか。',qa:[
['道具は自腹？','作業服も道具も、貸し出します。','最初からひととおり買い揃える必要はありません。現場作業員には試用期間が終わったあと、入社祝い金10万円も支給されます。'],
['出張の負担は？','ホテル代も食事代も、会社負担です。','出張のある仕事です。出張中は宿泊費と食事代の全額に加え、1日1,000円の手当が出ます。'],
['休みは取れる？','毎週、2日休みです。','完全週休2日制で、GW・夏季・年末年始の休暇もあります。自社のキャンプ場やゴルフ練習場も利用できます。'],
['通勤は車でも？','車で通えます。','札幌市東区東苗穂に無料の駐車場があります。交通費も支給されます。']],
day:'朝と午後に30分ずつ。<br>お昼は、もう1時間。',rest:'休憩は合わせて2時間です。勤務は17時までで、求人票では残業なし。仕事が終わってからの予定も立てられます。',future:'いつかは班をまとめる職長や、現場管理者へ。',bg:'7mtBqZo5G6I.webp'
},
{
name:'消防設備点検・工事スタッフ',hero:'panel',alt:'消防設備の受信機を点検するイメージ',point:[.255,.55],title:['10万㎡超の','施設も、現場に。'],tap:'担当する現場を見る',welcome:'設備室へ。',
stats:[['月給','<strong>30〜50</strong>万円'],['休日','土日祝'],['工事経験','<strong>3</strong>年以上']],
shot:'img/f16442680.webp',shotAlt:'設備室で働くイメージ',caption:'100,000㎡+',label:'病院・大学・大型商業施設',heading:'受信機の先に、<br>建物全体がある。',body:'自動火災報知設備の新設や受信機交換の経験を、消防設備の工事・点検に活かせます。建築設備の点検も担当し、延べ面積10万㎡を超える施設に入ることもあります。',link:'応募前に気になること　↓',
question:'今の資格で、<br>応募できますか。',qa:[
['資格は？','甲種4類と第二種電気工事士の両方です。','消防設備士甲種4類と第二種電気工事士が必要です。加えて工事の実務経験、高卒以上、普通自動車免許（AT限定可）が条件です。'],
['点検経験だけでも？','工事の実務が3年以上必要です。','対象は自動火災報知設備の新設、または受信機交換の工事です。点検のみの経験では、求人票の応募条件を満たしません。'],
['給与は？','月給30万〜50万円です。','正社員で、雇用期間の定めはありません。退職金制度は勤続10年以上が対象です。']],
day:'土曜、日曜、祝日。<br>休日はカレンダー通り。',rest:'勤務は朝8時から夕方5時まで、休憩は60分です。入社6か月後には有給休暇が10日付与されます。',future:'消防設備の工事経験を、建築設備の点検にも。',bg:'fpipe.jpg'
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
function answer(index,animate){
const [,a,body]=jobs[role].qa[index];
all('.ask button').forEach((b,n)=>b.setAttribute('aria-pressed',n===index));
$('.reply h3').textContent=a;$('.reply p').textContent=body;
if(animate&&!reduce.matches)$('.reply').animate([{transform:'translateY(8px) scale(.96)',opacity:.35},{transform:'none',opacity:1}],{duration:220})
}
function clearHit(){
clearTimeout(timer);clearTimeout(resetTimer);hero.classList.remove('hit');all('.spark').forEach(s=>s.remove());touch.removeAttribute('aria-disabled')
}
function selectJob(i,move){
clearHit();role=i;document.getElementById('qualify').hidden=!i;
const j=jobs[i];
all('nav button').forEach((b,n)=>b.setAttribute('aria-pressed',n===i));
document.body.classList.toggle('fire',!!i);
$('.face').src='start/'+j.hero+'.webp';$('.face').alt=j.alt;aim();
$('h1').innerHTML='<span>'+j.title[0]+'</span><br><span>'+j.title[1]+'</span>';
$('#touch strong').textContent=j.tap;$('.boom b').textContent=j.welcome;
$('.stats').innerHTML=j.stats.map(([k,v])=>'<div><small>'+k+'</small>'+v+'</div>').join('');
$('.startphoto img').src=j.shot;$('.startphoto img').alt=j.shotAlt;$('.startphoto span').textContent=j.caption;
$('.firstcopy .label').textContent=j.label;$('.firstcopy h2').innerHTML=j.heading;$('.firstcopy p').textContent=j.body;$('.underline').textContent=j.link;
$('.prompt h2').innerHTML=j.question;$('.ask').replaceChildren(...j.qa.map(([text],k)=>{const b=document.createElement('button');b.textContent=text;b.onclick=()=>answer(k,true);return b}));answer(0,false);
$('.hourscopy h2').innerHTML=j.day;$('.hourscopy p').textContent=j.rest;
$('#future p').textContent=j.future;$('#future').style.setProperty('--bg','url("/lifenics-test/img/'+j.bg+'")');
$('.form select').selectedIndex=i;
all('details').forEach(d=>d.open=false);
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
all('nav button').forEach((b,i)=>b.onclick=()=>selectJob(i,true));
new ResizeObserver(aim).observe(hero);
$('.cta').onclick=e=>{e.preventDefault();clearHit();all('.jobs details')[role].open=true;$('.form select').selectedIndex=role;go($('.jobs'))};
all('details').forEach((d,i)=>d.querySelector('summary').onclick=()=>{if(i<2&&!d.open){all('details')[1-i].open=false;$('.form select').selectedIndex=i}});
$('.apply').onclick=()=>{let form=$('.form');form.hidden=!form.hidden;$('.apply').setAttribute('aria-expanded',!form.hidden);$('.apply').textContent=form.hidden?'応募する　↗':'フォームを閉じる　×';if(!form.hidden)go($('.apply'))};
$('.submit').onclick=()=>$('.form p').textContent='デモのため、入力内容は送信されていません。';
selectJob(location.hash==='#req02'?1:0,false);
if(['#req01','#req02','#company'].includes(location.hash))$(location.hash).open=true;
if(location.hash==='#apply')$('.apply').click();
if(!reduce.matches){
const io=new IntersectionObserver(items=>items.forEach(({target,isIntersecting})=>{if(!isIntersecting)return;io.unobserve(target);target.animate([{translate:'0 34px',opacity:.1},{translate:'0 0',opacity:1}],{duration:580,easing:'cubic-bezier(.17,.8,.23,1)'})}),{threshold:.15});
all('.startphoto,.firstcopy,.prompt,.hours,.hourscopy,#future div').forEach(el=>io.observe(el))
}
