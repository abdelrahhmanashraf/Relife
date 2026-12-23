(() => {
'use strict';
const ar=document.documentElement.lang==='ar',reduce=matchMedia('(prefers-reduced-motion: reduce)'),q=(s,r=document)=>r.querySelector(s),qa=(s,r=document)=>[...r.querySelectorAll(s)];
const header=q('.header'),progress=q('.progress'),menu=q('.menu'),nav=q('.nav');
function closeNav(){nav.classList.remove('open');menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-label',ar?'فتح القائمة':'Open menu')}
menu.addEventListener('click',()=>{if(nav.classList.contains('open'))closeNav();else{nav.classList.add('open');menu.setAttribute('aria-expanded','true');menu.setAttribute('aria-label',ar?'إغلاق القائمة':'Close menu')}});
document.addEventListener('click',e=>{if(nav.classList.contains('open')&&!header.contains(e.target))closeNav()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){closeNav();menu.focus()}});
nav.addEventListener('click',e=>{if(e.target.closest('a'))closeNav()});
matchMedia('(min-width:961px)').addEventListener('change',e=>{if(e.matches)closeNav()});
let raf=false;const rail=qa('.rail a'),chapters=qa('.chapter');
function update(){raf=false;header.classList.toggle('scrolled',scrollY>30);progress.style.transform='scaleX('+Math.min(1,scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight))+')';if(rail.length){const curr=chapters.filter(x=>x.getBoundingClientRect().top<innerHeight*.52).at(-1)||chapters[0];rail.forEach(a=>{const yes=a.hash==='#'+curr.id;a.classList.toggle('active',yes);if(yes)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')})}}
function scrollUpdate(){if(!raf){raf=true;requestAnimationFrame(update)}}addEventListener('scroll',scrollUpdate,{passive:true});addEventListener('resize',scrollUpdate,{passive:true});update();
if('IntersectionObserver' in window&&!reduce.matches){document.documentElement.classList.add('js');const io=new IntersectionObserver((entries)=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('shown');io.unobserve(e.target)}}),{threshold:.06});qa('.reveal').forEach(e=>io.observe(e));setTimeout(()=>{qa('.reveal').filter(e=>{const r=e.getBoundingClientRect();return r.top<innerHeight&&r.bottom>0}).forEach(e=>e.classList.add('shown'))},1000)}
q('[data-top]')?.addEventListener('click',()=>scrollTo({top:0,behavior:reduce.matches?'instant':'smooth'}));
// Independent accordion toggle. Native details can always close the current item.
qa('.accordion').forEach(group=>qa('details',group).forEach(d=>d.addEventListener('toggle',()=>{if(d.open)qa('details',group).filter(x=>x!==d&&x.open).forEach(x=>x.open=false)})));
// Continuous logo reel with drag and keyboard interaction; no stop button.
qa('.marquee').forEach(el=>{
const track=q('.marquee-track',el),set=q('.logo-set',el);let pos=0,drag=false,start=0,base=0,pausedUntil=0,last=0,visible=false,frame=0;
function size(){return set.getBoundingClientRect().width||1}
function paint(){pos=((pos%size())+size())%size();track.style.transform='translate3d('+(-pos)+'px,0,0)';el.dataset.offset=pos.toFixed(2)}
function tick(now){frame=0;let dt=last?Math.min(40,now-last):0;last=now;if(visible&&!document.hidden&&!reduce.matches){if(!drag&&now>pausedUntil)pos+=dt*.035;paint();frame=requestAnimationFrame(tick)}}
function wake(){if(visible&&!document.hidden&&!reduce.matches&&!frame){last=0;frame=requestAnimationFrame(tick)}}
function stop(){cancelAnimationFrame(frame);frame=0;last=0}
if('IntersectionObserver'in window)new IntersectionObserver(([e])=>{visible=e.isIntersecting;if(visible)wake();else stop()}).observe(el);else{visible=true;wake()}
el.addEventListener('pointerdown',e=>{if(e.button!==0||reduce.matches)return;drag=true;start=e.clientX;base=pos;el.setPointerCapture(e.pointerId)});el.addEventListener('pointermove',e=>{if(drag){pos=base+start-e.clientX;paint()}});const end=()=>{if(drag){drag=false;pausedUntil=performance.now()+1000;wake()}};el.addEventListener('pointerup',end);el.addEventListener('pointercancel',end);el.addEventListener('lostpointercapture',end);
el.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();if(reduce.matches){el.scrollLeft+=e.key==='ArrowRight'?120:-120;return}pos+=e.key==='ArrowRight'?120:-120;paint();pausedUntil=performance.now()+1000;wake()}});
document.addEventListener('visibilitychange',()=>document.hidden?stop():wake());reduce.addEventListener('change',()=>reduce.matches?stop():wake());
});
// Portfolio filter
qa('[data-filter]').forEach(b=>b.addEventListener('click',()=>{qa('[data-filter]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));qa('.project-card').forEach(c=>{c.hidden=b.dataset.filter!=='all'&&c.dataset.region!==b.dataset.filter;if(!c.hidden)c.classList.add('shown')})}));
// Accessible gallery dialog
const light=q('.lightbox');if(light){let opener;qa('[data-gallery]').forEach(b=>b.addEventListener('click',()=>{opener=b;const im=q('img',light);im.src=b.dataset.gallery;im.alt=b.dataset.caption;q('.bar p',light).textContent=b.dataset.caption;if(light.showModal)light.showModal();else light.setAttribute('open','')}));q('button',light).addEventListener('click',()=>light.close());light.addEventListener('click',e=>{if(e.target===light)light.close()});light.addEventListener('close',()=>opener?.focus())}
// Form deliberately opens a mail draft; no fake submission.
const form=q('#enquiry');if(form){const v=new URLSearchParams(location.search).get('topic');if([...form.topic.options].some(o=>o.value===v))form.topic.value=v;form.addEventListener('submit',e=>{e.preventDefault();if(!form.reportValidity())return;const fd=new FormData(form),topic=form.topic.selectedOptions[0].textContent;const body=(ar?'الاسم: ':'Name: ')+fd.get('person')+'\n'+(ar?'البريد: ':'Email: ')+fd.get('email')+'\n'+(ar?'الشركة: ':'Organisation: ')+fd.get('organisation')+'\n'+(ar?'الموضوع: ':'Topic: ')+topic+'\n\n'+fd.get('notes');let status=q('.formstatus',form);status.hidden=false;status.textContent=ar?'تم تجهيز مسودة البريد. إذا لم يفتح تطبيق البريد، راسلنا عبر عنوان البريد المباشر الموضح في الصفحة.':'Your draft is ready. If your email app does not open, use the direct email address on this page.';location.href='mailto:'+form.dataset.email+'?subject='+encodeURIComponent('ReLife — '+topic)+'&body='+encodeURIComponent(body)})}
})();
