const menu=document.querySelector('#menu');
function setMenu(on){menu.setAttribute('aria-expanded',on);document.querySelector('nav').classList.toggle('show',on)}
menu.onclick=()=>setMenu(menu.getAttribute('aria-expanded')!=='true');
document.addEventListener('click',e=>{if(!menu.contains(e.target))setMenu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.getAttribute('aria-expanded')==='true'){setMenu(false);menu.focus()}});
const scene=document.querySelector('#open')
const jacket=document.querySelector('#case')
const toggle=document.querySelector('#switch')
const canvas=jacket.querySelector('canvas')
const ctx=canvas.getContext('2d')
const still=jacket.querySelector('img')
const mobile=matchMedia('(max-width: 700px)').matches
const folder=mobile?'small':'frames'
const src=i=>'/uchida-sea/'+folder+'/'+String(i).padStart(2,'0')+'.webp?v=2'
const end=48
const frames=[]
let goal=0, painted=-1, expanded=false, started=false
let trigger, automatic, localTween
const state={frame:0}
function paint(){
 let nearest=-1
 for(let i=0;i<=end;i++){
  if(frames[i]&&(nearest<0||Math.abs(goal-i)<Math.abs(goal-nearest)))nearest=i
 }
 if(nearest<0||nearest===painted)return
 const img=frames[nearest]
 if(canvas.width!==img.width){canvas.width=img.width;canvas.height=img.height}
 ctx.clearRect(0,0,canvas.width,canvas.height)
 ctx.drawImage(img,0,0)
 painted=nearest
 jacket.classList.add('painted')
}
function setOpen(on){
 expanded=on
 const label=on?'ジャケットを閉じる':'ジャケットを開く'
 jacket.setAttribute('aria-label',label)
 for(const btn of [jacket,toggle])btn.setAttribute('aria-expanded',String(on))
 toggle.textContent=label
}
function draw(){
 goal=Math.round(state.frame)
 if((goal>=24)!==expanded)setOpen(goal>=24)
 paint()
}
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
const enhanced=!!(ctx&&window.gsap&&window.ScrollTrigger)
async function loadFrames(){
 if(started||!enhanced)return
 started=true
 const queue=[0,48,24,12,36,6,18,30,42]
 for(const step of [3,1])for(let i=step;i<end;i+=step)if(!queue.includes(i))queue.push(i)
 async function fetchNext(){
  while(queue.length){
   const i=queue.shift()
   const img=new Image()
   img.src=src(i)
   try{await img.decode();frames[i]=img;paint()}catch{
    if(i===0||i===end){img.onload=()=>{frames[i]=img;paint()};img.src='/uchida-sea/frames/'+String(i).padStart(2,'0')+'.webp?v=2'}
   }
  }
 }
 await Promise.all(Array.from({length:4},fetchNext))
}
function cancelScroll(){automatic?.kill();automatic=null}
for(const e of ['touchstart','wheel','keydown','pointerdown'])window.addEventListener(e,cancelScroll,{passive:true})
function flip(force){
 const open=force===true||!expanded
 cancelScroll()
 if(!enhanced||reduce.matches){
  jacket.classList.remove('painted')
  painted=-1
  still.src='/uchida-sea/frames/'+(open?'48':'00')+'.webp?v=2'
  state.frame=open?end:0
  goal=state.frame
  setOpen(open)
  return
 }
 loadFrames()
 if(trigger){
  const pos={y:scrollY}
  automatic=gsap.to(pos,{y:open?trigger.end:trigger.start,duration:1.45,ease:'power2.inOut',onUpdate:()=>window.scrollTo({top:pos.y,behavior:'instant'})})
 }else{
  localTween?.kill()
  localTween=gsap.to(state,{frame:open?end:0,duration:1.2,ease:'power2.inOut',onUpdate:draw})
 }
}
jacket.onclick=toggle.onclick=flip
document.querySelector('.enter').addEventListener('click',event=>{
 if(!trigger){if(!expanded)flip(true);return}
 event.preventDefault()
 cancelScroll()
 const pos={y:scrollY}
 automatic=gsap.to(pos,{y:trigger.start,duration:.82,ease:'power2.inOut',
  onUpdate:()=>window.scrollTo({top:pos.y,behavior:'instant'}),
  onComplete:()=>{jacket.focus({preventScroll:true});flip(true)}})
})
if(enhanced){
 gsap.registerPlugin(ScrollTrigger)
 ScrollTrigger.config({ignoreMobileResize:true})
 const media=gsap.matchMedia()
 media.add('(prefers-reduced-motion: no-preference)',()=>{
  loadFrames()
  gsap.from('.cover .gold',{opacity:0,y:14,duration:1.1,ease:'power2.out',clearProps:'opacity,transform'})
  gsap.to('.shore img',{yPercent:8,ease:'none',scrollTrigger:{trigger:'.shore',start:'top bottom',end:'bottom top',scrub:true}})
  for(const el of document.querySelectorAll('.friends,.songs,article,.works .layout,#buy h2')){
   gsap.from(el,{opacity:0,y:22,duration:.85,ease:'power2.out',clearProps:'transform,opacity',scrollTrigger:{trigger:el,start:'top 94%',once:true}})
  }
  return ()=>{cancelScroll();localTween?.kill()}
 })
 media.add('(prefers-reduced-motion: no-preference) and (min-height:600px)',()=>{
  document.documentElement.classList.add('motion')
  // A tall sheet moves normally until the last line clears the viewport.
  const sheets=document.querySelectorAll('.sheet')
  const observer=new ResizeObserver(entries=>{
   for(const {target} of entries)target.style.setProperty('--height',target.offsetHeight+'px')
  })
  sheets.forEach(sheet=>observer.observe(sheet))
  const timeline=gsap.timeline({scrollTrigger:{trigger:scene,start:'top top',end:()=>'+='+(scene.offsetHeight-2*scene.querySelector('.stage').offsetHeight),scrub:.23,invalidateOnRefresh:true}})
  timeline.to(state,{frame:end,duration:1,ease:'sine.inOut',onUpdate:draw, startAt:{frame:0}},0)
          .to('.harbour',{scale:1.10,yPercent:-3,duration:1,ease:'none'},0)
  trigger=timeline.scrollTrigger
  ScrollTrigger.refresh()
  return ()=>{observer.disconnect();cancelScroll();trigger=null;document.documentElement.classList.remove('motion')}
 })
 window.addEventListener('load',()=>ScrollTrigger.refresh())
}
