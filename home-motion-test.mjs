import assert from 'node:assert/strict';
import {initHomeMotion} from './src/home-motion.js';
class Mock{
 constructor(rect={top:0,left:0,width:600,height:60}){this.rect=rect;const set=new Set();this.classList={add:(x)=>set.add(x),remove:x=>set.delete(x),contains:x=>set.has(x),toggle:(x,on)=>on?set.add(x):set.delete(x)};this.listeners={};this.attrs={};this.styles={};this.style={setProperty:(k,v)=>this.styles[k]=v}}
 addEventListener(n,fn){(this.listeners[n]??=[]).push(fn)}
 removeEventListener(n,fn){this.listeners[n]=(this.listeners[n]||[]).filter(x=>x!==fn)}
 fire(n,e={}){for(const fn of this.listeners[n]||[])fn(e)}
 getBoundingClientRect(){return this.rect}
 getClientRects(){return [this.rect]}
 setAttribute(k,v){this.attrs[k]=v}
 removeAttribute(k){delete this.attrs[k]}
 getAttribute(k){return this.attrs[k]}
 closest(){return null}
 scrollIntoView(){this.scrolled=true}
}
const root=new Mock(),nav=new Mock(),hero=new Mock({top:100,left:100,width:400,height:300}),frame=new Mock(),brand=new Mock(),anchor=new Mock(),section=new Mock({top:900}),card=new Mock({top:1300});
anchor.setAttribute('href','#templates');hero.querySelector=()=>frame;root.querySelector=s=>({'.product-nav':nav,'.hp-hero-visual':hero,'#templates':section}[s]||null);root.querySelectorAll=s=>s==='.product-brand'?[brand]:s.includes('nav a')?[anchor]:s.startsWith('a[href')?[anchor]:[card];
const win=new Mock(),reduce=new Mock(),fine=new Mock();reduce.matches=false;fine.matches=true;win.matchMedia=s=>s.includes('reduced')?reduce:fine;win.scrollY=0;win.innerHeight=800;win.scrollTo=o=>win.lastScroll=o;
globalThis.window=win;globalThis.document={documentElement:{scrollHeight:2400,scrollTop:0}};globalThis.history={state:null,replaceState(){}};globalThis.location={pathname:'/index.html',search:''};let next=1;const tasks=new Map();globalThis.requestAnimationFrame=fn=>{let i=next++;tasks.set(i,fn);return i};globalThis.cancelAnimationFrame=i=>tasks.delete(i);const flush=()=>{for(const [i,fn] of [...tasks]){tasks.delete(i);fn()}};
let obs;globalThis.IntersectionObserver=class{constructor(cb){this.cb=cb;obs=this}observe(){}unobserve(){}disconnect(){}};win.IntersectionObserver=globalThis.IntersectionObserver;
const clean=initHomeMotion(root);let prevented=false;brand.fire('click',{preventDefault:()=>prevented=true});assert(prevented&&win.lastScroll.top===0);
anchor.fire('click',{preventDefault(){}});assert(section.scrolled);
assert(card.classList.contains('motion-wait'));obs.cb([{isIntersecting:true,target:card}]);assert(!card.classList.contains('motion-wait'));
hero.fire('pointermove',{clientX:480,clientY:170,pointerType:'mouse'});flush();assert(hero.classList.contains('hp-pointer-active'));assert.notEqual(hero.styles['--hp-ry'],'0deg');
hero.fire('pointerleave');assert.equal(hero.styles['--hp-ry'],'0deg');
win.scrollY=500;section.rect.top=10;win.fire('scroll');flush();assert(root.classList.contains('hp-scrolled'));assert.equal(anchor.attrs['aria-current'],'location');
reduce.matches=true;reduce.fire('change');assert(!hero.classList.contains('hp-pointer-active'));clean();assert.equal(win.listeners.scroll.length,0);
console.log('Home brand navigation, scroll reveal, pointer motion, active navigation and reduced-motion cleanup passed (mock DOM).');
