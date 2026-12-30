import {shareCard} from '@/lib/brand';
import type {Metadata} from 'next';
import Link from 'next/link';
import {Action} from '@/components/buttons';
import {publicData,site,type WebsiteConfig} from '@/lib/website';
import './download.css';
const description='Get KampusOne for Android, or use it in the browser on any phone or computer.';
export const revalidate=60;
export const metadata:Metadata={title:'Get the app',description,alternates:{canonical:site+'/download'},openGraph:{url:site+'/download',title:'Get KampusOne',description,images:[shareCard]}};
const steps=[['account','Create an account','Use Google or sign up with your email.'],['student-setup','Choose your school','Select your institution, faculty, department and level.'],['import-timetable','Add your classes','Import a timetable photo. Check the times, then save.'],['reminders','Set reminders','Allow notifications and alarms on your phone.']];
export default async function Download(){
 let data:WebsiteConfig|null=null,problem='';
 try{data=await publicData<WebsiteConfig>('/config');}catch{problem='The download could not load. Refresh this page in a moment.';}
 const android=data?.android;
 return <><section className="inner-print install-print" data-night-surface=""><div className="print-wrap">
  <div><span>Download</span><h1>Get<br/>KampusOne.</h1><p>Use one account on your phone and in your browser. Find your institution during setup to see what’s available on your campus.</p>
  <div className="go-row">{android?<Action href={android.url} hint={'v'+android.version+' · '+Math.ceil(android.sizeBytes/1048576)+' MB'}>Download for Android</Action>:data?.playStoreUrl?<Action href={data.playStoreUrl}>Google Play</Action>:null}
  <Action secondary={Boolean(android||data?.playStoreUrl)} href="https://mobile.kampusone.app">Open in browser</Action></div>
  {problem?<p role="alert">{problem}</p>:null}</div><img alt="KampusOne Home showing Precious’s classes, shortcuts and reminders" src="/docs/home.jpg" width="585" height="1266"/>
 </div></section>
 <section className="d-steps"><div className="k-wrap"><h2>Before your first class.</h2></div><ol tabIndex={0} aria-label="Set up KampusOne">{steps.map(([slug,title,copy])=><li key={slug}><Link href={'/docs/'+slug}><div className="d-stand"><img src={'/docs/'+slug+'.jpg'} width="585" height="1266" loading="lazy" alt={title+' in the KampusOne app'}/></div><h3>{title}</h3><p>{copy}</p></Link></li>)}</ol></section>
 <section className="g-list"><div className="k-wrap">
  <article id="android"><h2>Android</h2><div>{android?<><p>The app for your phone, with alarms that ring without data.</p><div className="k-actions"><a className="k-button" href={android.url}>Download for Android</a>{data?.playStoreUrl?<a className="k-button k-button-outline" href={data.playStoreUrl}>Google Play</a>:null}</div><p className="g-small">Version {android.version}, {Math.ceil(android.sizeBytes/1048576)} MB. Open the file, then allow the installation when Android asks.</p><details><summary>Check the file</summary><p className="g-sum">SHA-256 {android.sha256}</p></details></>:data?.playStoreUrl?<div className="k-actions"><a className="k-button" href={data.playStoreUrl}>Open Google Play</a></div>:<p>The next version is being prepared. Use KampusOne in the browser until then.</p>}</div></article>
  <article id="browser"><h2>Browser</h2><div><p>Works on any phone or computer. Nothing to install.</p><div className="k-actions"><a className={android?'k-button k-button-outline':'k-button'} href="https://mobile.kampusone.app">Open KampusOne</a></div></div></article>
  <article id="ios"><h2>iPhone and iPad</h2><div>{data?.iosUrl?<><p>Get the current version for iPhone and iPad.</p><div className="k-actions"><a className="k-button k-button-outline" href={data.iosUrl}>Get it for iPhone</a></div></>:<><p>The iPhone app is not out yet. KampusOne works in Safari today.</p><div className="k-actions">{data?.waitlistEnabled?<Link href="/waitlist?platform=IOS" className="k-button k-button-outline">Tell me when it is ready</Link>:<a className="k-button k-button-outline" href="https://mobile.kampusone.app">Open in Safari</a>}</div></>}</div></article>
  <p className="g-help">Stuck? <Link className="k-link" href="/docs">Read the guide</Link> or write to <a className="k-link" href="mailto:support@kampusone.app">support@kampusone.app</a>.</p>
 </div></section></>;
}
