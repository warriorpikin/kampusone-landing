import Link from 'next/link';
import type {ReactNode} from 'react';
import {Rider} from './day/campus';
import {Delivery,Lesson,Shop} from './day/moments';
import {Phone} from './day/phone';
import {Scene} from './scene';
import {Show} from './show';
import '@/app/documentation/help.css';
import './agents-welcome.css';
const roles:{id:string;title:string;time:string;dark?:boolean;screen:ReactNode;text:string;points:string[]}[]=[
 {id:'sell',title:'Sell',time:'12:31',screen:<Shop/>,text:'Your shop, on every phone on campus.',points:['Add photos, a description, the price and how many you have.','Students order and pay in the app.','A campus rider can bring it to the hall.']},
 {id:'teach',title:'Teach',time:'16:20',dark:true,screen:<Lesson/>,text:'Put what you explain well where your whole level can find it.',points:['Upload videos and notes, free or paid.','A paid video opens only for the student who bought it.','Take bookings for a lesson with you.']},
 {id:'deliver',title:'Deliver',time:'12:44',screen:<Delivery/>,text:'You know the short cuts. Use them.',points:['See where to pick up and which hall it goes to.','The campus map shows the way.','The student follows the order until it is there.']},
];
/** What visitors read before they sign in to apply. */
export function AgentsWelcome(){const enter=(to:string)=>`${to}?next=${encodeURIComponent('/agents')}`;return <div className="w-agents"><Scene place="shops" hour="day" crossing={<Rider/>}><h1>Work with your campus.</h1><p>Sell, teach or deliver. You apply with your KampusOne account.</p><div className="k-actions"><Link className="k-button" href={enter('/signup')}>Create an account</Link><Link className="k-button k-button-quiet" href={enter('/signin')}>Sign in</Link></div></Scene>
 <div className="h-page"><div className="k-wrap">{roles.map(role=><section className="h-guide" id={role.id} key={role.id}><div className="h-words"><h2>{role.title}</h2><p className="w-lead">{role.text}</p><ul>{role.points.map(point=><li key={point}>{point}</li>)}</ul></div><div className="h-view"><Show><Phone time={role.time} dark={role.dark}>{role.screen}</Phone></Show></div></section>)}
  <section className="h-end"><h2>Three steps to start</h2><ol className="w-steps"><li>Sign in and choose vendor, tutor or rider.</li><li>Fill in the application and confirm who you are.</li><li>We check it and tell you in the app and by email.</li></ol><div className="k-actions"><Link className="k-button" href={enter('/signin')}>Apply</Link><Link className="k-button k-button-outline" href="/contact">Ask us first</Link></div></section></div></div></div>;}
