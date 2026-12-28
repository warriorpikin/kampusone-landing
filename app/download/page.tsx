import type {Metadata} from 'next';
import Link from 'next/link';
import {publicData,site,type WebsiteConfig} from '@/lib/website';
import './download.css';
const description='Get KampusOne for Android, or use it in the browser on any phone or computer.';
export const revalidate=60;
export const metadata:Metadata={title:'Get the app',description,alternates:{canonical:site+'/download'},openGraph:{url:site+'/download',title:'Get KampusOne',description,images:['/og.jpg']}};
export default async function Download(){
 let data:WebsiteConfig|null=null,problem='';
 try{data=await publicData<WebsiteConfig>('/config');}catch{problem='The download could not load. Refresh this page in a moment.';}
 const android=data?.android;
 return <><section className="k-open"><div className="k-wrap"><h1>Get KampusOne</h1><p>One account works on your phone and in the browser.</p>{problem?<p role="alert" className="g-problem">{problem}</p>:null}</div></section>
 <section className="g-list"><div className="k-wrap">
  <article id="android"><h2>Android</h2><div>{android?<><p>The app for your phone, with alarms that ring without data.</p><div className="k-actions"><a className="k-button" href={android.url}>Download for Android</a>{data?.playStoreUrl?<a className="k-button k-button-outline" href={data.playStoreUrl}>Google Play</a>:null}</div><p className="g-small">Version {android.version}, {Math.ceil(android.sizeBytes/1048576)} MB. Open the file, then allow the installation when Android asks.</p><details><summary>Check the file</summary><p className="g-sum">SHA-256 {android.sha256}</p></details></>:data?.playStoreUrl?<div className="k-actions"><a className="k-button" href={data.playStoreUrl}>Open Google Play</a></div>:<p>The next version is being prepared. Use KampusOne in the browser until then.</p>}</div></article>
  <article id="browser"><h2>Browser</h2><div><p>Works on any phone or computer. Nothing to install.</p><div className="k-actions"><a className={android?'k-button k-button-outline':'k-button'} href="https://mobile.kampusone.app">Open KampusOne</a></div></div></article>
  <article id="ios"><h2>iPhone and iPad</h2><div>{data?.iosUrl?<><p>Get the current version for iPhone and iPad.</p><div className="k-actions"><a className="k-button k-button-outline" href={data.iosUrl}>Get it for iPhone</a></div></>:<><p>The iPhone app is not out yet. KampusOne works in Safari today.</p><div className="k-actions">{data?.waitlistEnabled?<Link href="/waitlist?platform=IOS" className="k-button k-button-outline">Tell me when it is ready</Link>:<a className="k-button k-button-outline" href="https://mobile.kampusone.app">Open in Safari</a>}</div></>}</div></article>
  <p className="g-help">Stuck? <Link className="k-link" href="/documentation">Read the guide</Link> or write to <a className="k-link" href="mailto:support@kampusone.app">support@kampusone.app</a>.</p>
 </div></section></>;
}
