import Link from 'next/link';
import type {WebsiteConfig} from '@/lib/website';
import s from './store-links.module.css';

function play(){
 return <svg width="27" height="28" viewBox="0 0 30 32" aria-hidden="true"><path fill="#42bef7" d="M1 1L16 16 1 31Q0 30 0 29V3Q0 1 1 1"/><path fill="#49c57b" d="M1 1Q2 0 4 1L22 11 16 16Z"/><path fill="#ffce46" d="M16 16 22 11 28 14Q31 16 28 18L22 21Z"/><path fill="#fa5058" d="M16 16 22 21 4 31Q2 32 1 31Z"/></svg>;
}
function apple(){
 return <svg width="28" height="32" viewBox="0 0 24 27" fill="currentColor" aria-hidden="true"><path d="M16.9.8q.4 2.2-1.6 4.4-1.5 1.8-3.7 1.7-.2-2.3 1.6-4.1Q14.8 1 16.9.8M21.9 9.4c-2.9 1.8-3.8 7.1.8 9.1-.8 2.6-3.5 7.1-5.9 7.1-1.6 0-2.6-1.1-4.6-1.1-2.1 0-2.9 1.1-4.5 1.1-2.6 0-6.4-6.5-6.4-11.3 0-4.6 2.9-7.4 6.1-7.4 1.7 0 3.3 1.1 4.6 1.1 1.4 0 3-1.1 5-1.1 2 0 3.6.8 4.9 2.5"/></svg>;
}
export function StoreLinks({settings,home=false}:{settings?:WebsiteConfig|null;home?:boolean}){
 const stores=[
  {name:'App Store',href:settings?.iosUrl,host:/^https:\/\/apps\.apple\.com\//,logo:apple()},
  {name:'Google Play',href:settings?.playStoreUrl,host:/^https:\/\/play\.google\.com\/store\/apps\/details\?/,logo:play()},
 ];
 return <div aria-label="App stores" className={s.links}>{stores.map(({name,href,host,logo})=>{
  const enabled=href&&host.test(href);
  const content=<>{logo}<span>{enabled?<small>{name==='Google Play'?'Get it on':'Download on the'}</small>:null}{name}</span></>;
  if(home)return <Link key={name} href="/download" aria-label={name+' download options'}>{content}</Link>;
  return enabled?<a key={name} href={href} rel="noopener noreferrer">{content}</a>:<span key={name} role="link" aria-disabled="true" aria-label={name+' link unavailable'}>{content}</span>;
 })}</div>
}
