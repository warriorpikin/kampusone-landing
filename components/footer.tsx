'use client';
import {SocialLinks} from './social-links';
import Link from 'next/link';
import {useEffect,useState} from 'react';
import {Action} from './buttons';
import {usePath} from './use-path';
import {usePortalAuth} from './auth-provider';

const groups=[['Explore',[['Download','/download'],['Pricing','/pricing'],['Blog','/blog'],['Docs','/docs'],['Agents','/agents'],['FAQ','/faq']]],['KampusOne',[['Our story','/about'],['Team','/team'],['Contact','/contact'],['Privacy','/privacy'],['Terms','/terms'],['Delete account','/account-deletion']]]] as const;
function LocalTime(){
 const [time,set]=useState('');
 useEffect(()=>{
  const fmt=new Intl.DateTimeFormat('en-GB',{timeZone:'Africa/Lagos',hour:'2-digit',minute:'2-digit'});
  const tick=()=>set(fmt.format(new Date()));tick();const id=setInterval(tick,15000);
  return ()=>clearInterval(id);
 },[]);
 return <span>Benin City &nbsp; {time} WAT</span>;
}
export function Footer(){
 const path=usePath();
 const {user}=usePortalAuth();
 return <footer className="end-page">
 <div className="end-inner">
 <div className="end-say">
   {path==='/account'?<>
     <p>Need help?<br/><strong>Talk to us.</strong></p>
     <div className="go-row"><Action href="/contact" secondary>Contact support</Action></div>
   </>:<>
     <p>Ready for tomorrow?<br/><strong>Get KampusOne today.</strong></p>
     <div className="go-row">
       <Action href="/download">Get the app</Action>
       {user?<Action href="/account" secondary>My account</Action>:<Action href="/signup" secondary>Create account</Action>}
     </div>
   </>}
 </div>
 {groups.map(([title,links])=><nav key={title} aria-label={title}><h2>{title}</h2>{links.map(([name,href])=><Link key={href} href={href}>{name}</Link>)}</nav>)}
 <SocialLinks/>
 </div>
 <div className="end-ticker"><span>© {new Date().getFullYear()} KampusOne</span><LocalTime/></div>
</footer>}
