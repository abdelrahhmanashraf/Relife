(()=>{
const q=s=>document.querySelector(s), hero=q('.future'),art=q('.orbit'),dust=q('.dust'),dlg=q('.factory'),open=q('.visit'),pics=[...dlg.querySelectorAll('img')],dots=[...dlg.querySelectorAll('[data-index]')],reduced=matchMedia('(prefers-reduced-motion: reduce)');
for(let i=0;i<35;i++){const el=document.createElement('i');el.style.cssText='--l:'+(6+Math.random()*39)+'%;--t:'+(14+Math.random()*58)+'%;--d:'+(4+Math.random()*5)+'s;--delay:-'+Math.random()*7+'s;--s:'+(1+Math.random()*2.6)+'px';dust.appendChild(el)}
hero.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'||reduced.matches||dlg.open)return;art.style.setProperty('--x',(e.clientX/innerWidth-.5)*32+'px');art.style.setProperty('--y',(e.clientY/innerHeight-.5)*24+'px')});
hero.addEventListener('pointerleave',()=>{art.style.removeProperty('--x');art.style.removeProperty('--y')});
let index=0,timer,touch;
function schedule(){clearTimeout(timer);if(dlg.open&&!document.hidden&&!reduced.matches)timer=setTimeout(()=>show(index+1),3000)}
function show(n){index=(n+pics.length)%pics.length;pics.forEach((p,i)=>{if(!p.src)p.src=p.dataset.src;p.classList.toggle('active',i===index);dots[i].setAttribute('aria-current',String(i===index))});schedule()}
open.onclick=()=>{dlg.showModal();show(0)};
q('.dismiss').onclick=()=>dlg.close();
dlg.addEventListener('close',()=>{clearTimeout(timer);open.focus({preventScroll:true})});
dlg.onclick=e=>{if(e.target!==dlg)return;const r=dlg.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dlg.close()};
dots.forEach((b,i)=>b.onclick=()=>show(i));dlg.querySelectorAll('[data-slide]').forEach(b=>b.onclick=()=>show(index+Number(b.dataset.slide)));
dlg.onkeydown=e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();show(index+(e.key==='ArrowRight'?1:-1))}};
dlg.ontouchstart=e=>touch=e.touches[0].clientX;dlg.ontouchend=e=>{let diff=e.changedTouches[0].clientX-touch;if(Math.abs(diff)>45)show(index+(diff<0?1:-1))};
document.addEventListener('visibilitychange',schedule);reduced.addEventListener('change',schedule);
})();
