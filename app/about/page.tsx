import type {Metadata} from 'next';
import {Action} from '@/components/buttons';
import {site} from '@/lib/website';
const description='How Gideon Igiehon Aisosa started KampusOne at the University of Benin to help Nigerian students plan their day.';
export const metadata:Metadata={title:'Our story',description,alternates:{canonical:site+'/about'},openGraph:{url:site+'/about',title:'About KampusOne',description,images:['/kampusone-share.jpg']}};
export default function About(){return <>
 <section className="inner-print about-print" data-night-surface=""><div className="print-wrap">
  <div><span>Our story</span><h1>It started<br/>at UNIBEN.</h1><p>One question kept coming up in the class group. “Which hall are we using today?”</p><Action href="/team">Meet the team</Action></div>
  <img src="/campus/gate.webp" alt="Illustration of students walking to lectures on campus" width="1536" height="1024"/>
 </div></section>
 <div className="story-notes print-wrap">
  <section><h2>Before the first lecture</h2><p>The timetable was a photo in a group chat. A change of venue was buried under a hundred messages. And knowing the name of the hall didn’t mean you knew the way there.</p></section>
  <section><h2>Built on campus</h2><p>Gideon Igiehon Aisosa, a Computer Engineering student at the University of Benin, started KampusOne to put those everyday answers within reach of Nigerian students.</p></section>
  <section><h2>After class</h2><div><p>There’s more to campus than lectures. Take a break, order lunch, run your shop, find an event or revise with Kira.</p><Action href="/download">Get KampusOne</Action></div></section>
 </div>
 </>}
