import {brandTitle as title,brandDescription as description,studentAudience,shareCard} from '@/lib/brand';
import Link from 'next/link';
import type {Metadata} from 'next';
import {StoreLinks} from '@/components/store-links';
import {CampusDay} from '@/components/campus-day';
import {Precious} from '@/components/precious';
import {TeamSection} from '@/components/team-section';
import {Plans} from '@/components/plans';
import {FAQ} from '@/components/faq';
import {Action} from '@/components/buttons';
import {LatestStories} from '@/components/latest-stories';
import {articles,ld,site} from '@/lib/website';
import './home.css';

export const metadata:Metadata={title:{absolute:title},description,alternates:{canonical:site},openGraph:{type:'website',url:site,siteName:'KampusOne',title,description,images:[shareCard]},twitter:{card:'summary_large_image',title,description,images:[shareCard]}};
export const revalidate=45;
const about={'@context':'https://schema.org','@graph':[
 {'@type':'Organization','@id':site+'/#organization',name:'KampusOne',url:site,description,logo:site+'/assets/brand/K1_symbol_terracotta.svg',email:'support@kampusone.app',founder:{'@type':'Person',name:'Gideon Igiehon Aisosa',url:site+'/team'},foundingLocation:{'@type':'Place',name:'University of Benin, Benin City, Nigeria'},sameAs:['https://x.com/kampusOne_','https://instagram.com/kampusone_','https://www.linkedin.com/company/kampus-one/','https://www.tiktok.com/@kampus.one']},
 {'@type':'WebSite','@id':site+'/#website',name:'KampusOne',url:site,description,inLanguage:'en',audience:studentAudience,publisher:{'@id':site+'/#organization'}},
 {'@type':'MobileApplication',name:'KampusOne',operatingSystem:'Android',applicationCategory:'EducationalApplication',description,audience:studentAudience,url:site+'/download',installUrl:site+'/download',screenshot:['home','timetable','calculator','kira','cgpa'].map(x=>site+'/docs/'+x+'.jpg'),offers:{'@type':'Offer',price:'0',priceCurrency:'NGN'},publisher:{'@id':site+'/#organization'}},
]};
const glyphs=[
 'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2M7 3v4m10-4v4M3 10h18m-13 5h3m3 0h2',
 'M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15m6-12v15',
 'M3 11v3m4-7v10m5-14v18m5-14v10m4-6v3',
 'M3 4v16h18M8 16v-4m5 4V6m5 10V9',
 'M6 7h12l2 14H4zM9 10V6a3 3 0 016 0v4',
 'M3 20v-2q0-5 6-5t6 5v2M5.5 7a3.5 3.5 0 1 0 7 0 3.5 3.5 0 1 0-7 0M16 4q6 3 0 6m1 4q5 0 4 6',
 'M12 21C-9 9 8-2 12 7c5-9 21 2 0 14ZM9 12h6m-3-3v6',
 'M3 10l9-7 9 7v11h-6v-7H9v7H3z'
];
const features=[['Timetable and alarms','import-timetable'],['Campus map','map'],['Kira study tools','kira'],['GPA and CGPA','cgpa'],['Marketplace','marketplace'],['Groups and events','events'],['Contribute','contribute'],['Roommates','padi']];
export default async function Home(){
 const list=await articles().catch(()=>[]);
 return <><script type="application/ld+json" dangerouslySetInnerHTML={{__html:ld(about)}}/>
  <CampusDay/><Precious/>
  <section className="tools-index" id="features"><div className="print-wrap">
   <div className="tool-lead"><p className="eyepoint">Inside KampusOne</p><h2 className="section-say">One app.<br/><span>Your campus.</span></h2>
   <p>Plan your classes, study with Kira, meet other students and shop on campus. KampusOne started at the University of Benin in Nigeria and is built for students everywhere.</p>
   <Action href="/docs">Explore Docs</Action></div>
   <div className="tool-menu">{features.map(([title,slug],i)=><Link href={'/docs/'+slug} key={slug}><svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path d={glyphs[i]}/></svg>{title}</Link>)}</div>
  </div></section>
  <Plans/>
  <LatestStories list={list}/>
  <TeamSection/><FAQ/>
  <section className="tools-index"><div className="print-wrap">
   <div className="tool-lead"><h2 className="section-say">Get <span>KampusOne.</span></h2><Action href="/download">Get the app</Action></div>
   <StoreLinks home/>
  </div></section>
 </>;
}
