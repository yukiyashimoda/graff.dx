// スマホのメニューの開け閉め
(()=>{const r=document.documentElement,b=document.querySelector('.hd button'),n=document.querySelector('.hd nav');
const set=o=>{r.classList.toggle('open',o);b.setAttribute('aria-expanded',o);b.setAttribute('aria-label',o?'メニューを閉じる':'メニューを開く')};
b.onclick=()=>set(!r.classList.contains('open'));
n.addEventListener('click',e=>{if(e.target.closest('a'))set(false)});
addEventListener('keydown',e=>{if(e.key==='Escape'&&r.classList.contains('open')){set(false);b.focus()}});
matchMedia('(max-width:1000px)').addEventListener('change',()=>set(false))})();
