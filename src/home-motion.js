/** Progressive homepage enhancement. Research pages and exported HTML do not run this module. */
export function initHomeMotion(root) {
 if(!root)return ()=>{};
 const reduce=window.matchMedia('(prefers-reduced-motion: reduce)'),fine=window.matchMedia('(hover: hover) and (pointer: fine)');
 const nav=root.querySelector('.product-nav'),hero=root.querySelector('.hp-hero-visual'),frame=hero?.querySelector('.hp-specimen-frame');
 const navLinks=Array.from(root.querySelectorAll('.product-nav nav a[href^="#"]'));
 const sectionLinks=navLinks.map(a=>({a,target:root.querySelector(a.getAttribute('href'))})).filter(x=>x.target);
 let scrollFrame=0,pointerFrame=0,pointer=null,observer=null,disposed=false;
 const cleanup=[];
 function listen(el,event,fn,options){el?.addEventListener(event,fn,options);cleanup.push(()=>el?.removeEventListener(event,fn,options))}
 function smoothTo(target){
  if(target===root)window.scrollTo({top:0,behavior:reduce.matches?'instant':'smooth'});
  else target.scrollIntoView({block:'start',behavior:reduce.matches?'instant':'smooth'});
 }
 // All brand links target the actual top, not an anchor below a sticky header.
 root.querySelectorAll('.product-brand').forEach(a=>listen(a,'click',e=>{if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;e.preventDefault();smoothTo(root);try{history.replaceState(history.state,'',location.pathname+location.search)}catch{}}));
 root.querySelectorAll('a[href^="#"]:not(.product-brand)').forEach(a=>{
  // Do not intercept any link inside an inert paper specimen.
  if(a.closest('.specimen-window'))return;
  const href=a.getAttribute('href');if(!href||!/^#[a-zA-Z][\w-]*$/.test(href))return;
  const target=root.querySelector(href);if(!target)return;
  listen(a,'click',e=>{if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;e.preventDefault();smoothTo(target)});
 });
 function updateScroll(){
  scrollFrame=0;if(disposed||root.getClientRects().length===0)return;
  const y=window.scrollY||document.documentElement.scrollTop||0;
  root.classList.toggle('hp-scrolled',y>15);
  const max=Math.max(1,document.documentElement.scrollHeight-window.innerHeight);
  root.style.setProperty('--hp-scroll-progress',Math.min(1,Math.max(0,y/max)).toFixed(4));
  let active=null;const line=(nav?.getBoundingClientRect().height||74)+45;
  for(const item of sectionLinks)if(item.target.getBoundingClientRect().top<=line)active=item;
  for(const item of sectionLinks){if(item===active)item.a.setAttribute('aria-current','location');else item.a.removeAttribute('aria-current')}
 }
 function scheduleScroll(){if(!scrollFrame)scrollFrame=requestAnimationFrame(updateScroll)}
 listen(window,'scroll',scheduleScroll,{passive:true});listen(window,'resize',scheduleScroll,{passive:true});updateScroll();
 const revealTargets=Array.from(root.querySelectorAll('.hp-section-heading,.hp-template,.community-band,.hp-steps li,.hp-documentation>div,.hp-help dl>div'));
 function showAll(){observer?.disconnect();observer=null;revealTargets.forEach(el=>{el.classList.remove('motion-wait');el.classList.add('motion-in')})}
 if(!reduce.matches&&'IntersectionObserver' in window){
  observer=new IntersectionObserver(entries=>{for(const entry of entries)if(entry.isIntersecting){entry.target.classList.remove('motion-wait');entry.target.classList.add('motion-in');observer?.unobserve(entry.target)}},{threshold:0.08,rootMargin:'0px 0px -18px 0px'});
  revealTargets.forEach((el,i)=>{const rect=el.getBoundingClientRect();if(rect.top>window.innerHeight+12){el.style.setProperty('--hp-reveal-delay',Math.min(i%3,2)*48+'ms');el.classList.add('motion-wait');observer.observe(el)}else el.classList.add('motion-in')});
 }
 function resetPointer(){pointer=null;if(pointerFrame)cancelAnimationFrame(pointerFrame);pointerFrame=0;if(hero){hero.style.setProperty('--hp-mx','50%');hero.style.setProperty('--hp-my','50%');hero.style.setProperty('--hp-rx','0deg');hero.style.setProperty('--hp-ry','0deg');hero.classList.remove('hp-pointer-active')}}
 function drawPointer(){pointerFrame=0;if(!pointer||!hero||reduce.matches||!fine.matches)return;const {x,y}=pointer;hero.style.setProperty('--hp-mx',x*100+'%');hero.style.setProperty('--hp-my',y*100+'%');hero.style.setProperty('--hp-rx',(0.5-y)*3.2+'deg');hero.style.setProperty('--hp-ry',(x-0.5)*3.8+'deg');hero.classList.add('hp-pointer-active')}
 listen(hero,'pointermove',e=>{if(reduce.matches||!fine.matches||e.pointerType==='touch'||!frame)return;const r=hero.getBoundingClientRect();if(!r.width||!r.height)return;pointer={x:Math.max(0,Math.min(1,(e.clientX-r.left)/r.width)),y:Math.max(0,Math.min(1,(e.clientY-r.top)/r.height))};if(!pointerFrame)pointerFrame=requestAnimationFrame(drawPointer)},{passive:true});
 listen(hero,'pointerleave',resetPointer,{passive:true});listen(hero,'pointercancel',resetPointer,{passive:true});listen(window,'blur',resetPointer);
 listen(reduce,'change',()=>{if(reduce.matches){showAll();resetPointer()}});listen(fine,'change',()=>{if(!fine.matches)resetPointer()});
 // Focused controls cannot remain visually hidden after keyboard navigation.
 listen(root,'focusin',e=>{const target=e.target?.closest?.('.motion-wait');if(target){target.classList.remove('motion-wait');target.classList.add('motion-in');observer?.unobserve(target)}});
 return ()=>{disposed=true;cleanup.forEach(fn=>fn());showAll();resetPointer();if(scrollFrame)cancelAnimationFrame(scrollFrame);root.classList.remove('hp-scrolled')};
}
