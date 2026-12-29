import Link from 'next/link';
import type {Metadata} from 'next';
import {Buildings,Far,Lights,Near,Rider} from '@/components/day/campus';
import {Day} from '@/components/day/day';
import {Icon,type IconName} from '@/components/day/icons';
import {Screens} from '@/components/day/screens';
import {ArticleRow} from '@/components/article-row';
import {articles,ld,site} from '@/lib/website';
import '@/components/day/phone.css';
import './home.css';

const description='Classes, campus maps, a study tutor, shops, alarms and student life in one app for Nigerian universities.';
export const metadata:Metadata={title:{absolute:'KampusOne: everything campus, connected'},description,alternates:{canonical:site},openGraph:{type:'website',url:site,siteName:'KampusOne',locale:'en_NG',title:'Everything campus. Connected.',description,images:[{url:'/og.jpg',width:1200,height:630,alt:'KampusOne on a phone, in front of a university campus'}]},twitter:{card:'summary_large_image',title:'Everything campus. Connected.',description,images:['/og.jpg']}};
export const revalidate=60;

/** Everything in the app, by name. Each line says what it does in a few words. */
const index:[IconName,string,string][]=[['calendar','Timetable','Import it from a photo.'],['map','Campus map','Find any building, on foot.'],['spark','Kira','A tutor that waits for you.'],['bell','Alarms','They ring without data.'],['bag','Market','Campus shops, brought by a rider.'],['book','Materials','Notes and past questions.'],['play','Stories','Twenty-four hours, with music.'],['ticket','Events','What’s on, and your ticket.'],['people','Groups','Plan and study with your class.'],['home','Padi','Find a room or a roommate.'],['chart','GPA','Know where you stand.']];
const about={'@context':'https://schema.org','@graph':[
 {'@type':'Organization','@id':site+'/#organization',name:'KampusOne',url:site,logo:site+'/assets/brand/K1_symbol_terracotta.svg',email:'support@kampusone.app',sameAs:['https://x.com/kampusOne_','https://instagram.com/kampusone_','https://www.linkedin.com/company/kampus-one/','https://www.tiktok.com/@kampus.one']},
 {'@type':'WebSite','@id':site+'/#website',name:'KampusOne',url:site,inLanguage:'en-NG',publisher:{'@id':site+'/#organization'}},
 {'@type':'MobileApplication',name:'KampusOne',operatingSystem:'Android',applicationCategory:'EducationalApplication',description,url:site+'/download',offers:{'@type':'Offer',price:'0',priceCurrency:'NGN'},publisher:{'@id':site+'/#organization'}},
]};

export default async function Home(){
 const latest=(await articles().catch(()=>[])).filter(a=>!a.hide_from_search).slice(0,3);
 return <><script type="application/ld+json" dangerouslySetInnerHTML={{__html:ld(about)}}/>
 <Day far={<Far/>} mid={<Buildings/>} lights={<Lights/>} near={<Near/>} nearNight={<Near night/>} rider={<Rider/>} screens={<Screens/>}>
  <div className="day-caption" data-caption data-on=""><h1>Everything campus. Connected.</h1><p>One app for your classes, places, people and plans.</p><div className="k-actions"><Link className="k-button" href="/download">Get the app</Link><a className="k-button k-button-quiet" href="https://mobile.kampusone.app">Open in browser</a></div></div>
  <div className="day-caption" data-caption><time dateTime="06:00">6:00</time><h2>Up on time.</h2><p>Your alarm rings on the phone itself, even without data.</p></div>
  <div className="day-caption" data-caption><time dateTime="07:40">7:40</time><h2>Know the way.</h2><p>Your next class, and the walk to it.</p></div>
  <div className="day-caption" data-caption><time dateTime="12:30">12:30</time><h2>Lunch comes to you.</h2><p>Order from campus shops. A rider brings it.</p></div>
  <div className="day-caption" data-caption><time dateTime="16:00">16:00</time><h2>Ask until it makes sense.</h2><p>Kira explains, then tests you.</p></div>
  <div className="day-caption day-caption-dark" data-caption><time dateTime="20:00">20:00</time><h2>Your people, tonight.</h2><p>Stories, groups and what’s on.</p></div>
  <div className="day-caption day-caption-dark" data-caption><time dateTime="23:00">23:00</time><h2>Tomorrow is set.</h2><p>Sleep. KampusOne has the plan.</p><div className="k-actions"><Link className="k-button k-button-light" href="/download">Get the app</Link></div></div>
 </Day>
 <section className="index"><div className="k-wrap"><h2>All of it, in one place</h2><ul>{index.map(([icon,name,line])=><li key={name}><strong>{name}</strong><span><i><Icon name={icon}/></i>{line}</span></li>)}</ul></div></section>
 {latest.length?<section className="k-news"><div className="k-wrap"><div className="k-news-head"><h2>From the blog</h2><Link href="/blog">All stories</Link></div>{latest.map((a,i)=><ArticleRow key={a.id} article={a} lead={i===0}/>)}</div></section>:null}
 <section className="last"><img className="last-mark" src="/assets/brand/K1_symbol_white.svg" alt="" aria-hidden="true" loading="lazy"/><div className="k-wrap"><h2>Your day starts at 6:00.</h2><p>Free to start. One account for your phone and your browser.</p><div className="k-actions"><Link className="k-button k-button-light" href="/download">Get the app</Link><a className="k-button k-button-line" href="https://mobile.kampusone.app">Open in browser</a></div></div></section>
 </>;
}
