'use client';
import {StorySound} from './story-sound';
import styles from './precious.module.css';
import {useEffect,useRef,useState} from 'react';
import {PrintObject} from './campus-day';
import {Action} from './buttons';

const range=(n:number)=>Math.max(0,Math.min(1,n));
const curve=(a:number,b:number,p:number)=>{const s=range((p-a)/(b-a));return s*s*(3-2*s)};
const things=[1,7,10,8,5,9,2,4,6,0,7,1,10,8,7,5];
const pieces=Array.from({length:28},(_,i)=>i);
const path=Array.from({length:20},(_,i)=>i);

export function Precious(){
 const host=useRef<HTMLElement>(null),audio=useRef<StorySound|null>(null);
 const [sound,setSound]=useState<'off'|'on'|'loading'|'retry'>('off');
 async function toggleSound(){
  const player=audio.current;
  if(!player)return;
  if(sound==='on'){player.mute();setSound('off');return}
  setSound('loading');
  try{await player.enable();if(player===audio.current)setSound('on')}
  catch{if(player===audio.current)setSound('retry')}
 }
 useEffect(()=>{
  const section=host.current!, scene=section.querySelector<HTMLElement>('.drop-frame')!;
  const moving=(sel:string)=>Array.from(scene.querySelectorAll<HTMLElement>(sel));
  const debris=moving('.shard'),props=moving('.prop'),trail=moving('.path-step');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const player=new StorySound();
  audio.current=player;
  const visibility=()=>{if(document.hidden)player.stop()};
  document.addEventListener('visibilitychange',visibility);
  let handle=0,inside=false;
  function paint(){
   handle=0;
   if(reduced.matches){
    player.update(0);
    scene.removeAttribute('style');
    scene.removeAttribute('data-arrived');
    return;
   }
   if(!inside)return;
   const r=section.getBoundingClientRect(),f=range(-r.top/Math.max(r.height-scene.offsetHeight,1));
   player.update(f);
   const put=(key:string,n:number)=>scene.style.setProperty('--'+key,String(n));
   const crack=curve(.10,.193,f),fall=curve(.25,.72,f),suck=curve(.63,.815,f),light=curve(.79,.912,f);
   scene.toggleAttribute('data-arrived',f>.89);put('crack',crack);put('fall',fall);put('suck',suck);
   put('fracture',curve(.04,.133,f));put('sink',curve(.161,.251,f));put('plunge',curve(.225,.326,f));
   put('pose',curve(.265,.358,f));put('dissolve',curve(.258,.318,f));
   put('speech',curve(.31,.385,f)*(1-curve(.57,.705,f)));
   put('door',curve(.45,.68,f));put('light',light);put('reveal',curve(.89,.975,f));
   put('flow',Math.sin(f*20));put('fade',curve(.11,.20,f));
   for(const [i,el] of trail.entries()){
    const t=(i/20+f*1.83)%1,z=t*t;
    el.style.transform='translate(-50%,-50%) translateY('+(-27+119*z)+'svh) scale('+(z*2.6+.03)+')';
    el.style.opacity=String(curve(0,.2,t)*.58);
   }
   for(const [i,el] of debris.entries()){
    const a=i*2.399, k=curve(.12+(i%6)*.007,.37+(i%6)*.014,f);
    const width=(13+i%8*2)*Math.cos(a),lift=(8+i%9*2);
    el.style.opacity=String(curve(.013,.24,k)*(1-curve(.65,1,k)));
    el.style.transform='translate(-50%,-50%) translate('+(width*(.4+k))+'vw,'+(Math.sin(a)*4-lift*4*k*(1-k)+8*k)+'svh) rotate('+a*k*62+'deg) scale('+(.42+k*(i%3))+')';
   }
   for(const [i,el] of props.entries()){
    const a=i*2.399+f*.95, inView=curve(.28+(i%6)*.024,.438+(i%6)*.028,f);
    const fold=curve(.575+i*.006,.755+i*.005,f);
    const d=(1-fold)*(1.38-inView*.38);
    const x=(Math.cos(a)*(26+((i*17)%23))+Math.sin(i+f*22)*5)*d;
    const y=(Math.sin(a)*(20+((i*11)%24))+Math.cos(i+f*18)*6)*d+(1-inView)*32;
    el.style.transform='translate(-50%,-50%) translate('+x+'vw,'+y+'svh) rotate('+(i*61+f*120*(i%2?-1:1)+fold*235)+'deg) scale('+(inView*(1-fold)*(.61+(i%5)*.18))+')';
    el.style.opacity=String(inView);
   }
  }
  function schedule(){if(!handle&&(inside||reduced.matches))handle=requestAnimationFrame(paint)}
  const io=new IntersectionObserver(([e])=>{inside=e.isIntersecting;if(!inside)player.stop();schedule()},{rootMargin:'50% 0px'});
  io.observe(section);addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule);reduced.addEventListener('change',schedule);
  return ()=>{audio.current=null;player.dispose();document.removeEventListener('visibilitychange',visibility);io.disconnect();cancelAnimationFrame(handle);removeEventListener('scroll',schedule);removeEventListener('resize',schedule);reduced.removeEventListener('change',schedule)};
 },[]);
 return <section id="precious" ref={host} className="drop-story" aria-label="Precious finds KampusOne" data-night-surface="">
  <div className="drop-frame">
   <div className="drop-scene" aria-hidden="true">
    <div className="road">{path.map(i=><i key={i} className="path-step"/>)}</div>
    <div className="door"><img alt="" src="/assets/brand/K1_symbol_white.svg" width="180" height="144"/></div>
    <div className="surface">
     <div className="horizon"/>
     <div className="fissures"><svg viewBox="0 0 800 200" preserveAspectRatio="none" stroke="#28140f" strokeWidth="1.8" fill="none">
       {['400 102 300 89 232 94 217 73 158 77 126 62 52 59','400 92 344 71 299 66 318 52 271 45 266 23 193 11','390 92 454 74 489 77 500 61 553 58 542 44 633 33 608 20 665 4','392 99 525 104 596 88 621 95 704 78 758 80 793 66','404 104 474 116 508 137 552 132 587 153 595 147 650 176 715 182','400 109 332 123 310 150 222 154 236 173 169 178 122 197','398 104 220 119 202 111 132 127 69 123 16 151','400 99 409 139 447 159 423 182 455 200'].map(d=><path key={d} d={'M'+d} pathLength="1"/>)}
       <g strokeWidth=".95">
       {['302 89 280 81 253 82 241 74 197 73','217 73 217 54 172 45 161 34','299 66 265 59 212 63 197 59 155 54','489 77 502 84 553 75 599 74','553 58 582 48 621 49 630 43 655 42','621 95 655 105 704 101 738 111','508 137 529 148 551 160 553 182','310 150 258 164 267 175 233 188 229 200','222 154 203 142 164 147 139 137 92 149','409 139 370 156 355 178 309 182 282 199','318 52 381 41 376 31 397 22 387 17'].map(d=><path key={d} d={'M'+d} pathLength="1"/>)}
       </g>
     </svg></div>
     <div className="crater"><svg viewBox="0 0 800 220" preserveAspectRatio="none">
      <path d="M16 100 93 76 83 62 186 65 230 27 268 38 319 4 371 22 459 7 507 39 613 30 590 52 694 59 712 77 790 96 726 121 751 143 625 159 592 185 534 177 461 209 406 192 309 213 269 181 178 186 196 167 91 159 123 137 36 131 62 119Z" fill="#663522"/>
      <path d="M93 76 123 100 214 102 186 65 233 27 245 67 281 87 268 38 319 4 371 22 371 80 459 7 484 64 507 39 613 30 572 77 590 52 694 59 633 110 790 96 726 121 402 139 16 100Z" fill="#381f17"/>
      <path d="M16 100 123 100 214 91 233 65 291 72 344 50 417 67 496 64 558 90 631 74 676 100 790 96 726 121 751 143 625 159 592 185 534 177 461 209 406 192 309 213 269 181 178 186 196 167 91 159 123 137 36 131 62 119Z" fill="#1c1512"/>
     </svg></div>
     <div className="lost-books"><PrintObject index={8}/></div>
     <div className="catchment"><div className="stand">
      <img width="1122" height="1402" alt="" src="/campus/balance.webp"/>
      <div className="escaping-ticket"><svg viewBox="0 0 102 50">
        <path d="M2 2H100V19a6 6 0 0 0 0 12V48H2V31a6 6 0 0 0 0-12Z" fill="#ffdf9a" stroke="#3b241c" strokeWidth="2.5"/>
        <path d="M71 2v46" stroke="#7c3123" strokeWidth="2" strokeDasharray="4 3"/>
        <path d="M80 11v27m4-27v27m3-27v27m5-27v27" stroke="#48221c" strokeWidth="2"/>
        <path fill="#ad4023" d="m34 6 5 12 14 1-11 9 4 13-12-7-12 7 4-13-11-9 14-1Z"/>
      </svg></div>
     </div></div>
    </div>
    <div className="fracture">{pieces.map(i=><i key={i} className="shard"/>)}</div>
    <div className="props">{things.map((n,i)=><span key={i} className="prop"><PrintObject index={n}/></span>)}</div>
    <div className="student falling"/>
   </div>
   <div className="meet"><h2>Meet <em>Precious.</em></h2><p>She has a lecture at nine, orders to deliver and a test tomorrow.</p></div>
   <p className="journey">Precious is on her way to becoming <span>a planned student.</span></p>
   <div className="arrival"><h2>She found <em>KampusOne.</em></h2><p className={styles.invitation}>Get the full Precious experience.</p><Action href="/download">Get the app</Action></div>
   <button className={styles.sound} type="button" aria-label="Story sound" aria-pressed={sound==='on'} disabled={sound==='loading'} onClick={toggleSound}>
    <svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9h4l5-4v14l-5-4H3Z"/><path d={sound==='on'?'M16 8q4 4 0 8m3-11q7 7 0 14':'m16 9 6 6m0-6-6 6'}/></svg>
    <span aria-live="polite">{sound==='retry'?'Retry sound':sound==='loading'?'Loading…':sound==='on'?'Sound on':'Sound off'}</span>
   </button>
   <a href="#features" className="skip-story">Skip story</a>
  </div>
 </section>
}
