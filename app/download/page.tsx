import {shareCard} from '@/lib/brand';
import type {Metadata} from 'next';
import Link from 'next/link';
import {StoreLinks} from '@/components/store-links';
import {PhonePreview} from '@/components/phone-preview';
import {Action} from '@/components/buttons';
import {publicData,site,type WebsiteConfig} from '@/lib/website';
import './download.css';
const description='Find KampusOne on Google Play or the App Store, or open it in your browser.';
export const revalidate=60;
export const metadata:Metadata={title:'Get the app',description,alternates:{canonical:site+'/download'},openGraph:{url:site+'/download',title:'Get KampusOne',description,images:[shareCard]}};
const steps=[['account','Create an account','Use Google or sign up with your email.'],['student-setup','Choose your school','Select your institution, faculty, department and level.'],['import-timetable','Add your classes','Import a timetable photo. Check the times, then save.'],['reminders','Set reminders','Allow notifications and alarms on your phone.']];
export default async function Download(){
 let data:WebsiteConfig|null=null;
 try{data=await publicData<WebsiteConfig>('/config');}catch{ /* Keep store badges disabled if the service can't confirm these URLs. */ }

 return <><section className="inner-print install-print" data-night-surface=""><div className="print-wrap">
  <div><span>Download</span><h1>Get<br/>KampusOne.</h1><p>Use one account on your phone and in your browser. Find your institution during setup to see what’s available on your campus.</p>
  <StoreLinks settings={data}/>
  <Action href="https://mobile.kampusone.app">Open in browser</Action>
  </div><PhonePreview slug="home" alt="Precious’s classes, shortcuts and reminders" eager/>
 </div></section>
 <section className="d-steps"><div className="k-wrap"><h2>Before your first class.</h2></div><ol tabIndex={0} aria-label="Set up KampusOne">{steps.map(([slug,title,copy])=><li key={slug}><Link href={'/docs/'+slug}><div className="d-stand"><PhonePreview slug={slug} alt={title+' in the KampusOne app'}/></div><h3>{title}</h3><p>{copy}</p></Link></li>)}</ol></section>
 <section className="g-list"><div className="k-wrap">
  <p className="g-help">Stuck? <Link className="k-link" href="/docs">Read the guide</Link> or write to <a className="k-link" href="mailto:support@kampusone.app">support@kampusone.app</a>.</p>
 </div></section></>;
}
