import type {Metadata} from 'next';
import Link from 'next/link';
import {Gather} from '@/components/day/moments';
import {Phone} from '@/components/day/phone';
import {Scene} from '@/components/scene';
import {site} from '@/lib/website';
import './about.css';
const description='Why KampusOne exists: one place for the classes, places, people and services of a Nigerian campus.';
export const metadata:Metadata={title:'About',description,alternates:{canonical:site+'/about'},openGraph:{url:site+'/about',title:'About KampusOne',description,images:['/og.jpg']}};
const kept=[['Less effort, not more noise.','Every feature has to earn its place in a student’s day.'],['Made for the networks we have.','We build for slow data and everyday Android phones first.'],['Your account is yours.','You can delete it, and its data, whenever you want.']] as const;
export default function About(){return <>
 <Scene place="gate" hour="morning"><h1>A campus should be easier to live in.</h1><p>A timetable in one place, updates in another, directions by word of mouth. KampusOne puts them together.</p></Scene>
 <section className="a-gather"><div className="a-stage"><div className="k-wrap">
  <div className="a-say"><h2>Built from an ordinary kind of friction</h2><p>Campus life is full of useful systems, but students meet them as separate pieces and find help through whoever happens to know someone. KampusOne makes those pieces feel like one experience, shaped first in Nigerian universities.</p></div>
  <div className="a-table" role="img" aria-label="A photocopied timetable, a group chat and a hand-drawn way to class turn into one screen on a phone.">
   <Phone time="7:12"><Gather/></Phone>
   <img className="a-loose a-paper" src="/scenes/paper.svg" alt="" width="640" height="400" loading="lazy"/>
   <div className="a-loose a-talk" aria-hidden="true"><p>Please, has the venue changed?</p><p>Who is in class?</p><p>LT 2, I think</p></div>
   <img className="a-loose a-note" src="/scenes/note.svg" alt="" width="420" height="330" loading="lazy"/>
  </div></div></div></section>
 <section className="a-place"><img src="/assets/images/campus-hero.webp" alt="A university campus in Ota, Nigeria, seen from above" width="1200" height="800" loading="lazy"/></section>
 <section className="a-kept"><div className="k-wrap"><h2>What we hold on to</h2><ul>{kept.map(([title,text],i)=><li key={title}><strong>{title}</strong><p>{i===2?<>You can <Link className="k-link" href="/account-deletion">delete it, and its data</Link>, whenever you want.</>:text}</p></li>)}</ul><p className="a-next"><Link className="k-button" href="/team">Meet the team</Link></p></div></section></>;}
