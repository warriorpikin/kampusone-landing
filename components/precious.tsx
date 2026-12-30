'use client';
import {useEffect,useRef} from 'react';
import {PrintObject} from './campus-day';
import {Action} from './buttons';

const range=(n:number)=>Math.max(0,Math.min(1,n));
const curve=(a:number,b:number,p:number)=>{const s=range((p-a)/(b-a));return s*s*(3-2*s)};
const things=[1,7,10,8,5,9,2,4,6,0,7,1,10,8,7,5];
const pieces=Array.from({length:28},(_,i)=>i);
const path=Array.from({length:20},(_,i)=>i);

export function Precious(){
 const host=useRef<HTMLElement>(null);
 useEffect(()=>{
  const section=host.current!, scene=section.querySelector<HTMLElement>('.drop-frame')!;
  const moving=(sel:string)=>Array.from(scene.querySelectorAll<HTMLElement>(sel));
  const debris=moving('.shard'),props=moving('.prop'),trail=moving('.path-step');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let handle=0,inside=false;
  function paint(){
   handle=0;
   if(!inside||reduced.matches)return;
   const r=section.getBoundingClientRect(),f=range(-r.top/Math.max(r.height-scene.offsetHeight,1));
   const put=(key:string,n:number)=>scene.style.setProperty('--'+key,String(n));
   const crack=curve(.095,.235,f),fall=curve(.22,.72,f),suck=curve(.63,.815,f),light=curve(.79,.912,f);
   scene.toggleAttribute('data-arrived',f>.89);put('crack',crack);put('fall',fall);put('suck',suck);
   put('pose',curve(.17,.22,f));put('dissolve',curve(.24,.41,f));
   put('speech',curve(.24,.35,f)*(1-curve(.57,.705,f)));
   put('door',curve(.45,.68,f));put('light',light);put('reveal',curve(.89,.975,f));
   put('flow',Math.sin(f*20));put('fade',curve(.08,.15,f));
   for(const [i,el] of trail.entries()){
    const t=(i/20+f*1.83)%1,z=t*t;
    el.style.transform='translate(-50%,-50%) translateY('+(-27+119*z)+'svh) scale('+(z*2.6+.03)+')';
    el.style.opacity=String(curve(0,.2,t)*.58);
   }
   for(const [i,el] of debris.entries()){
    const a=i*2.399, distance=(i%7+4)*crack;
    el.style.transform='translate(-50%,-50%) translate('+Math.cos(a)*distance*6+'vw,'+(Math.sin(a)*distance*4-fall*73)+'svh) rotate('+a*crack*40+'deg) scale('+(1+crack*(i%3))+')';
   }
   for(const [i,el] of props.entries()){
    const a=i*2.399+f*.95, inView=curve(.19+(i%6)*.038,.42+(i%6)*.033,f);
    const fold=curve(.575+i*.006,.755+i*.005,f);
    const d=(1-fold)*(1.38-inView*.38);
    const x=(Math.cos(a)*(26+((i*17)%23))+Math.sin(i+f*22)*5)*d;
    const y=(Math.sin(a)*(20+((i*11)%24))+Math.cos(i+f*18)*6)*d+(1-inView)*32;
    el.style.transform='translate(-50%,-50%) translate('+x+'vw,'+y+'svh) rotate('+(i*61+f*120*(i%2?-1:1)+fold*235)+'deg) scale('+(inView*(1-fold)*(.61+(i%5)*.18))+')';
    el.style.opacity=String(inView);
   }
  }
  function schedule(){if(!handle&&inside)handle=requestAnimationFrame(paint)}
  const io=new IntersectionObserver(([e])=>{inside=e.isIntersecting;schedule()},{rootMargin:'50% 0px'});
  io.observe(section);addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule);reduced.addEventListener('change',schedule);
  return ()=>{io.disconnect();cancelAnimationFrame(handle);removeEventListener('scroll',schedule);removeEventListener('resize',schedule);reduced.removeEventListener('change',schedule)};
 },[]);
 return <section id="precious" ref={host} className="drop-story" aria-label="Precious finds KampusOne" data-night-surface="">
  <div className="drop-frame">
   <div className="drop-scene" aria-hidden="true">
    <div className="road">{path.map(i=><i key={i} className="path-step"/>)}</div>
    <div className="door"><img alt="" src="/assets/brand/K1_symbol_white.svg" width="180" height="144"/></div>
    <div className="horizon"><div/><div/></div>
    <div className="crater"><svg viewBox="0 0 800 220" preserveAspectRatio="none"><path d="M0 124 153 101 111 76 280 85 248 12 361 78 419 32 474 76 665 35 589 90 800 75 648 134 688 169 508 140 559 217 383 157 310 196 265 156 45 178 169 138Z" fill="#150f0e"/></svg></div>
    <div className="fracture">{pieces.map(i=><i key={i} className="shard"/>)}</div>
    <div className="props">{things.map((n,i)=><span key={i} className="prop"><PrintObject index={n}/></span>)}</div>
    <div className="student stand"/><div className="student falling"/>
   </div>
   <div className="meet"><p className="eyepoint">Campus life</p><h2>Meet <br/>Precious.</h2><p>She has a lecture at nine, orders to deliver and a test tomorrow.</p></div>
   <p className="journey">Precious is on her way to becoming <span>a planned student.</span></p>
   <div className="arrival"><h2>She found<br/>KampusOne.</h2><Action href="/download">Get the app</Action></div>
   <a href="#features" className="skip-story">Skip story <span aria-hidden="true">↓</span></a>
  </div>
 </section>
}
