import Link from 'next/link';
import type {Metadata} from 'next';
import {CampusDay} from '@/components/campus-day';
import {Precious} from '@/components/precious';
import {TeamSection} from '@/components/team-section';
import {Plans} from '@/components/plans';
import {FAQ} from '@/components/faq';
import {Action} from '@/components/buttons';
import {ArticleRow} from '@/components/article-row';
import {articles,ld,site} from '@/lib/website';
import './home.css';

const description='Plan classes, study with Kira, find lecture halls and shop on campus. KampusOne is a student app for Nigerian universities, starting at the University of Benin.';
const title='KampusOne | All in one student app for Nigerian universities';
export const metadata:Metadata={title:{absolute:title},description,alternates:{canonical:site},openGraph:{type:'website',url:site,siteName:'KampusOne',locale:'en_NG',title,description,images:[{url:'/kampusone-share.jpg',width:1200,height:630,alt:'KampusOne. Already ready for school.'}]},twitter:{card:'summary_large_image',title,description,images:['/kampusone-share.jpg']}};
export const revalidate=45;
const about={'@context':'https://schema.org','@graph':[
 {'@type':'Organization','@id':site+'/#organization',name:'KampusOne',url:site,logo:site+'/assets/brand/K1_symbol_terracotta.svg',email:'support@kampusone.app',founder:{'@type':'Person',name:'Gideon Igiehon Aisosa',url:site+'/team'},foundingLocation:{'@type':'Place',name:'University of Benin, Benin City, Nigeria'},sameAs:['https://x.com/kampusOne_','https://instagram.com/kampusone_','https://www.linkedin.com/company/kampus-one/','https://www.tiktok.com/@kampus.one']},
 {'@type':'WebSite','@id':site+'/#website',name:'KampusOne',url:site,inLanguage:'en-NG',publisher:{'@id':site+'/#organization'}},
 {'@type':'MobileApplication',name:'KampusOne',operatingSystem:'Android',applicationCategory:'EducationalApplication',description,url:site+'/download',installUrl:site+'/download',screenshot:['home','timetable','calculator','kira','cgpa'].map(x=>site+'/docs/'+x+'.jpg'),offers:{'@type':'Offer',price:'0',priceCurrency:'NGN'},publisher:{'@id':site+'/#organization'}},
]};
const features=[['Timetable and alarms','import-timetable'],['Campus map','map'],['Kira study tools','kira'],['GPA and CGPA','cgpa'],['Marketplace','marketplace'],['Groups and events','events'],['Contribute','contribute'],['Roommates','padi']];
export default async function Home(){
 const list=await articles().catch(()=>[]);
 const latest=list.filter(a=>!a.hide_from_search).slice(0,3);
 return <><script type="application/ld+json" dangerouslySetInnerHTML={{__html:ld(about)}}/>
  <CampusDay/><Precious/>
  <section className="tools-index" id="features"><div className="print-wrap">
   <div className="tool-lead"><p className="eyepoint">Inside KampusOne</p><h2 className="section-say">One app.<br/><span>Your campus.</span></h2>
   <p>Gideon Igiehon Aisosa started KampusOne at the University of Benin to bring the parts of a student’s day together.</p>
   <Action href="/docs">Explore Docs</Action></div>
   <div className="tool-menu">{features.map(([title,slug],i)=><Link href={'/docs/'+slug} key={slug}><small>0{i+1}</small>{title}<span>↗</span></Link>)}</div>
  </div></section>
  <Plans/>
  <section className="latest-print" id="blog" data-night-surface=""><div className="print-wrap">
   <p className="eyepoint">Blog</p>
   <div className="news-title"><h2 className="section-say">Campus stories.</h2><Action secondary href="/blog">All stories</Action></div>
   {latest.length?latest.map((a,i)=><ArticleRow key={a.id} article={a} lead={i===0}/>):<p>Find student stories and the latest news on our <Link href="/blog">blog</Link>.</p>}
  </div></section>
  <TeamSection/><FAQ/>
 </>;
}
