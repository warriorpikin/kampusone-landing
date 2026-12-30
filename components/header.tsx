"use client";
import {KiraMark} from './kira-mark';
import Link from 'next/link';
import {useRef,useEffect,useState} from 'react';
import {usePortalAuth} from './auth-provider';
import {usePath} from './use-path';

const links=[['Home','/'],['Pricing','/#pricing'],['Blog','/blog'],['Docs','/docs'],['Download','/download'],['Become an agent','/agents'],['Team','/team'],['About','/about'],['FAQ','/#faq'],['Contact','/contact']];
export function askKira(question=''){
 window.dispatchEvent(new CustomEvent('kampusone:ask',{detail:question}));
}
export function Header(){
 const {user,signOut}=usePortalAuth(), path=usePath(), account=user?'/account':'/signin', name=user?'My account':'Sign in';
 const [approved,setApproved]=useState<string|null>(null);
 const [failure,failed]=useState(false);
 const agent=user&&(user.roles.some(role=>['VENDOR','TUTOR','RIDER'].includes(role))||approved===user.id);
 const menu=useRef<HTMLDialogElement>(null);
 const bar=useRef<HTMLElement>(null);
 const [sound,setSound]=useState(false);
 const audio=useRef<AudioContext|null>(null);

 useEffect(()=>{
   const header=bar.current;
   const launcher=header?.querySelector<HTMLElement>('.kira-launch');
   const motion=matchMedia('(prefers-reduced-motion: reduce)');
   const updateAgent=(event:Event)=>setApproved((event as CustomEvent<boolean>).detail&&user?user.id:null);
   let frame=0;
   function measure(){
     if(!header)return;
     frame=0;
     const top=document.elementFromPoint(16,43);
     const dark=top?.closest('[data-night-surface]')||[...document.querySelectorAll('[data-night-surface]')].some(el=>{
      const r=el.getBoundingClientRect();return r.top<49&&r.bottom>49;
     });
     header?.classList.toggle('in-ink',Boolean(dark));
     const bounds=document.getElementById('precious')?.getBoundingClientRect();
     const offer=document.querySelector('.day-print');
     const inStory=bounds && bounds.top < innerHeight-20 && bounds.bottom > 20;
     // Check the full launcher footprint against links and form controls on phones.
     let obstructs=false;
     if(!inStory && launcher && innerWidth<960 && !menu.current?.open){
       const r=launcher.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;
       const edge=launcher.offsetWidth*.38;
       obstructs=[[0,0],[-edge,0],[edge,0],[0,-edge],[0,edge]].some(([dx,dy])=>
         document.elementsFromPoint(x+dx,y+dy).some(el=>
           el.closest('main :is(input,textarea,select,label,button,a,summary),footer a')));
     }
     header.classList.toggle('over-control',obstructs);
     header.classList.toggle('in-story',Boolean(inStory));
     const travel=offer?Math.max(0,1-offer.getBoundingClientRect().bottom/innerHeight):Math.min(1,scrollY/135);
     const collapse=offer?Math.max(0,Math.min(1,(travel-.45)/.5)):travel;
     const folded=motion.matches?Number(collapse>.5):collapse*collapse*(3-2*collapse);
     header.style.setProperty('--fold',String(folded));
     header.classList.toggle('folded',folded>.93);
     header.classList.toggle('past-top',scrollY>40);
   }
   function schedule(){if(!frame)frame=requestAnimationFrame(measure)}
   addEventListener('kampusone:agent-approved',updateAgent);measure();addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule);
   const ro=new ResizeObserver(schedule);ro.observe(document.body);
   return ()=>{removeEventListener('kampusone:agent-approved',updateAgent);ro.disconnect();cancelAnimationFrame(frame);removeEventListener('scroll',schedule);removeEventListener('resize',schedule)};
 },[path,user]);

 // A short, opt-in tactile click. No audio files, and no playback on page load.
 useEffect(()=>{
  if(!sound)return;
  const tone=(e:Event)=>{
    if(e.target instanceof Element&&!e.target.closest('a,button,summary,label'))return;
    const c=audio.current;if(!c||c.state!=='running')return;
    const osc=c.createOscillator(), gain=c.createGain(), now=c.currentTime;
    osc.frequency.setValueAtTime(154,now);osc.frequency.exponentialRampToValueAtTime(68,now+.08);
    gain.gain.setValueAtTime(.09,now);gain.gain.exponentialRampToValueAtTime(.0001,now+.11);
    osc.connect(gain);gain.connect(c.destination);osc.start();osc.stop(now+.12);
  };
  document.addEventListener('click',tone);return ()=>document.removeEventListener('click',tone);
 },[sound]);
 useEffect(()=>()=>{void audio.current?.close()},[]);
 function toggle(){
  if(!sound&&window.AudioContext){
    audio.current??=new AudioContext();void audio.current.resume();setSound(true);
  }else setSound(false);
 }
 const soundButton=<button type="button" aria-pressed={sound} aria-label={sound?'Mute button sounds':'Enable button sounds'} title={sound?'Mute sounds':'Enable sounds'} onClick={toggle} className="orb sound-orb"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 8h3l5-4c1-.7 2-.2 2 1v14c0 1-1 1.7-2 1l-5-4H3a2 2 0 0 1-2-2v-4q0-2 2-2"/><path d={sound?'M16 8q3 4 0 8m3-11q5 7 0 14':'M16.5 9.5l5 5m0-5-5 5'} stroke="currentColor" strokeWidth="2" strokeLinecap="round" fill="none"/></svg></button>;
 async function logout(){
  failed(false);
  try{await signOut();setApproved(null);menu.current?.close()}catch{failed(true)}
 }
 const nav=links.map(([title,url])=>[url==='/agents'&&user?'Applications':title,url]);
 if(agent)nav.splice(6,0,['Dashboard','/agents/dashboard'],['Payouts','/agents/payouts']);
 return <header className="top-rail" ref={bar}>
  <div className="rail-inner">
   <Link href="/" className="brand-tab" aria-label="KampusOne home">
    <span className="brand-icon" aria-hidden="true"/><span className="brand-letters" aria-hidden="true"/>
   </Link>
   <div className="orb-row">
    <Link href={account} className="profile-orb">{name}</Link>
    <button className="open-menu" aria-haspopup="dialog" aria-label="Open menu" onClick={()=>menu.current?.showModal()}>
     Menu <svg viewBox="0 0 26 19" width="24" height="19" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round">
       <path d="M2 6C9 6 14 2 24 4"/><path d="M2 15C12 17 17 12 24 13"/>
     </svg>
    </button>
   </div>
  </div>
  <button className="kira-launch" aria-label="Ask Kira" aria-haspopup="dialog" title="Ask Kira" onClick={()=>askKira()}><KiraMark/></button>
  <dialog className="rail-menu" aria-label="Site menu" ref={menu} onClick={e=>{if(e.target===e.currentTarget)menu.current?.close()}}>
   <div><div className="menu-title">Menu <button aria-label="Close menu" onClick={()=>menu.current?.close()}>×</button></div>
   <nav aria-label="Main">{[...nav,[name,account]].map(([label,href])=><Link key={href} href={href} onClick={()=>menu.current?.close()} aria-current={path===href?'page':undefined}>{label}</Link>)}</nav>
   <button className="menu-support" type="button" onClick={()=>{menu.current?.close();askKira()}}><KiraMark/> Ask Kira</button>
   {user&&<button className="menu-logout" type="button" onClick={logout}>Sign out</button>}
   {failure&&<p role="alert">Couldn’t sign out. Please try again.</p>}
   <div className="mobile-sound">{soundButton}<span>Button sounds {sound?'on':'off'}</span></div></div>
  </dialog>
 </header>
}
