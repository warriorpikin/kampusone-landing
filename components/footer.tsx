'use client';
import Link from 'next/link';
import {useEffect,useState} from 'react';
import {Action} from './buttons';

const groups=[['Explore',[['Download','/download'],['Pricing','/pricing'],['Blog','/blog'],['Docs','/docs'],['Agents','/agents'],['FAQ','/faq']]],['KampusOne',[['Our story','/about'],['Team','/team'],['Contact','/contact'],['Privacy','/privacy'],['Terms','/terms'],['Delete account','/account-deletion']]]] as const;
const social=[['X','https://x.com/kampusOne_'],['Instagram','https://instagram.com/kampusone_'],['TikTok','https://www.tiktok.com/@kampus.one'],['LinkedIn','https://www.linkedin.com/company/kampus-one/'],['Facebook','https://www.facebook.com/share/1FwEjpWoHu/'],['WhatsApp','https://wa.me/2348120611249']] as const;
function LocalTime(){
 const [time,set]=useState('');
 useEffect(()=>{
  const fmt=new Intl.DateTimeFormat('en-GB',{timeZone:'Africa/Lagos',hour:'2-digit',minute:'2-digit'});
  const tick=()=>set(fmt.format(new Date()));tick();const id=setInterval(tick,15000);
  return ()=>clearInterval(id);
 },[]);
 return <span>Benin City &nbsp; {time} WAT</span>;
}
export function Footer(){return <footer className="end-page">
 <div className="end-inner">
 <div className="end-say"><p>Ready for tomorrow?<br/><strong>Get KampusOne today.</strong></p><div className="go-row"><Action href="/download">Get the app</Action><Action href="/signup" secondary>Create account</Action></div></div>
 {groups.map(([title,links])=><nav key={title} aria-label={title}><h2>{title}</h2>{links.map(([name,href])=><Link key={href} href={href}>{name}</Link>)}</nav>)}
 <div className="end-social">{social.map(([name,href])=><a key={href} href={href} target="_blank" rel="noopener noreferrer">{name} ↗</a>)}</div>
 </div>
 <div className="end-ticker"><span>© {new Date().getFullYear()} KampusOne</span><LocalTime/></div>
</footer>}
