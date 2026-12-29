import type {Metadata} from 'next';
import Link from 'next/link';
import type {ReactNode} from 'react';
import {Chat,Classes,Code,Community,Explain,Shop} from '@/components/day/moments';
import {Phone} from '@/components/day/phone';
import {Route} from '@/components/day/screens';
import {Scene} from '@/components/scene';
import {Show} from '@/components/show';
import {site} from '@/lib/website';
import './help.css';
const description='Short guides for KampusOne: your account, classes and exams, communities, Kira, messages, the campus map, and selling or teaching.';
export const metadata:Metadata={title:'Guides',description,alternates:{canonical:site+'/documentation'},openGraph:{url:site+'/documentation',title:'KampusOne guides',description,images:['/og.jpg']}};
type Guide={id:string;title:string;time:string;screen:ReactNode;steps:string[]};
const guides:Guide[]=[
 {id:'account',title:'Create your account',time:'8:02',screen:<Code/>,steps:[
  'Choose Create an account on the website or app. Enter your name, email and a password of at least ten characters.',
  'Accept the terms, then enter the six-digit code sent to your email. You can use this same account on the website and app.',
  'In the app, choose your university, faculty, department and level. Programme is optional. Tell us how you heard about KampusOne if you want to.',
 ]},
 {id:'timetable',title:'Plan classes and exams',time:'8:09',screen:<Classes/>,steps:[
  'Open Explore, then Timetable, to add classes manually or import a timetable with Kira. Add instructions to exclude courses you do not offer. Review dates and times before saving.',
  'Open Explore, then Exam timetable, to upload your exam schedule or add papers. Include a full date, start and finish time for each exam. Exam cards replace class cards during the saved exam period.',
  'For the first paper each day, reminders are scheduled two hours, one hour, thirty minutes and fifteen minutes before the exam. Allow notifications and check Android alarm permissions.',
  'To disable the remaining reminders for that day, open the alarm’s awareness screen and confirm the email code. Dismissing a ringing alarm alone keeps later reminders active.',
 ]},
 {id:'community',title:'Subscribe to a community',time:'10:15',screen:<Community/>,steps:[
  'Open a community and choose Subscribe. Review its guidelines and complete your eligibility form.',
  'Only community admins review your full name, matriculation number, department and level. Your nickname is shown within the community.',
  'Your request stays pending until an admin reviews it. Approved subscriptions have notifications enabled; you can change them in the community settings.',
 ]},
 {id:'kira',title:'Study with Kira',time:'16:00',screen:<Explain/>,steps:[
  'Open Kira to ask a question or attach a PDF, text document or image. Documents can be up to 100 MB; images have a smaller limit. Compress larger files first.',
  'Text PDFs are extracted before the request is sent. Large documents use selected excerpts. Password-protected and scanned PDFs may need an unlocked copy or text you can paste.',
  'Open Settings, then Subscription, to see the plans, your campus price and what each one gives you. Payment takes place on a secure page.',
  'Kira can use relevant details from your previous chats when memory is enabled. Review answers and verify important dates and academic rules.',
 ]},
 {id:'messages',title:'Message and share media',time:'17:20',screen:<Chat/>,steps:[
  'Open Messages, then a conversation. It opens at the latest messages.',
  'Tap the attachment button to pick a photo, video or document. Keep the conversation open while an upload finishes; retries can resume missing chunks.',
  'Tap received media to open the full-screen viewer. A pending or failed item shows its status and a retry action.',
 ]},
 {id:'maps',title:'Find places around campus',time:'7:40',screen:<Route/>,steps:[
  'Open Map, choose a university and a published campus, then search for a place. Map detail varies by campus.',
  'Tap the location button and allow location access to centre and zoom to your position.',
  'Choose a destination and a walking route. The route shortens as you move; it recalculates if you leave the path.',
  'Turn on 3D buildings to see mapped footprints. Heights are approximate when source data does not contain a building height.',
 ]},
 {id:'agents',title:'Teach, sell or deliver',time:'12:31',screen:<Shop/>,steps:[
  'Open Agents on the website and choose Vendor, Tutor or Rider. Complete the application and identity requirements.',
  'After approval, vendors can add photos, descriptions, prices and stock, then choose Upload product. There is no separate product review submission for an approved vendor.',
  'Tutors can upload free, booking-included or paid resources. Paid videos are linked to the purchasing account and open inside the app.',
 ]},
];
/** Each guide has the app beside it. The screen starts to move when you reach the words it belongs to. */
export default function Documentation(){return <><Scene place="library" hour="day"><h1>Make KampusOne yours.</h1><p>Practical guides for the website and app.</p></Scene>
 <div className="h-page"><div className="k-wrap"><nav className="h-nav" aria-label="Guides">{guides.map(guide=><a href={'#'+guide.id} key={guide.id}>{guide.title}</a>)}</nav>
  {guides.map(guide=><section className="h-guide" id={guide.id} key={guide.id}><div className="h-words"><h2>{guide.title}</h2><ol>{guide.steps.map(step=><li key={step}>{step}</li>)}</ol></div><div className="h-view"><Show><Phone time={guide.time}>{guide.screen}</Phone></Show></div></section>)}
  <section className="h-end"><h2>Still stuck?</h2><p>Use Support in the app or email <a className="k-link" href="mailto:support@kampusone.app">support@kampusone.app</a>. For a payment issue, include the payment reference. Never send a password or verification code.</p><div className="k-actions"><Link href="/contact" className="k-button">Talk to us</Link><Link href="/download" className="k-button k-button-outline">Get the app</Link></div></section></div></div></>;}
