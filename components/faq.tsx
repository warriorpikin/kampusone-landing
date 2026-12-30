import Link from 'next/link';
import {ld} from '@/lib/website';
import {HelpButton} from './plans';

const topics=[
 {title:'Getting started',items:[
 ['What is KampusOne?','KampusOne brings classes, AI study tools, student communities and campus shopping together in one app. It’s designed for students at universities, polytechnics, colleges of education and other tertiary institutions around the world.','home'],
 ['Is KampusOne available at my institution?','We started at the University of Benin in Nigeria. We’re expanding campus by campus. Check the list of institutions when you set up your student profile. Maps, groups and local services depend on your campus.','student-setup'],
 ['Can I use KampusOne on an iPhone?','Open mobile.kampusone.app in Safari. You can use the same account on Android and in your browser. Check Download for the latest app releases.','download'],
 ['How do I sign in with Google?','Choose Sign in, then Continue with Google. Choose the email tied to your KampusOne account. You can also sign in with email. Apple sign in is coming later.','sign-in'],
 ['I haven’t received my email code. What can I do?','Check the email address on the verification screen, then look in Spam or Junk. Wait for the resend timer to finish and request a new code. Use the most recent code.','verify-email']
 ]},
 {title:'Classes and study',items:[
 ['How do I add my timetable?','Open Timetable from Home. Choose Import and select a clear photo or PDF. Check the days, class times and venues before saving. You can also enter classes individually.','import-timetable'],
 ['Where can I find the calculator?','Choose Calculator in the shortcuts on Home. For course grades, choose CGPA and add the units and grade for each course.','calculator'],
 ['Can Kira help me study my lecture notes?','Open Kira and add your notes or a PDF. Ask about a specific page, request an explanation or make practice questions. Compare important answers with your lecturer’s material.','kira-uploads'],
 ['Why didn’t my class reminder ring?','Check the time saved on your timetable. In Android settings, allow KampusOne notifications and alarms. Check battery restrictions and your alarm volume, then set a test reminder.','reminders']
 ]},
 {title:'Plans and campus services',items:[
 ['Is KampusOne free?','Yes. Timetables, alarms, the map and starter Kira access are free. You pay separately for purchases, deliveries and optional study upgrades.','subscription'],
 ['How does the ₦500 Squad offer work?','Squad is for four students. The launch offer brings the monthly price down from ₦2,000 to ₦500 per student, a 75% discount. Squad checkout is coming soon.','subscription'],
 ['Can I sell, teach or deliver on campus?','Open Agents and choose your role. Sign in, complete the application and provide the details requested for your role. Your application goes through review before you can start.','agents'],
 ['How do I track my order?','Open your ongoing orders in Marketplace and select the order. Check its current status and the delivery information. Only confirm receipt after you have the order.','orders'],
 ['How do I get help with my account?','For a personal issue, open Support in KampusOne or use the Contact page. Include the affected screen and what happened. Never share passwords or verification codes.','support']
 ]}
];
export function FAQ({standalone=false}:{standalone?:boolean}){
 const Title=standalone?'h1':'h2';
 return <section id="faq" className="faq-sheet" aria-labelledby="faq-heading"><div className="print-wrap">
  <script type="application/ld+json" dangerouslySetInnerHTML={{__html:ld({'@context':'https://schema.org','@type':'FAQPage',mainEntity:topics.flatMap(t=>t.items.map(([name,text])=>({'@type':'Question',name,acceptedAnswer:{'@type':'Answer',text}})))})}}/>
  <p className="eyepoint">FAQ</p>
  <Title className="section-say" id="faq-heading">Your questions. <span>Our answers.</span></Title>
  <div className="sheet-grid"><div>{topics.map(({title,items})=><div className="faq-group" key={title}><h3>{title}</h3>{items.map(([q,a,href])=><details key={q} name="help"><summary>{q}</summary><p>{a}</p><Link href={'/docs/'+href}>Read the guide</Link></details>)}</div>)}</div>
   <aside className="plan-review support-note"><img src="/brand/symbol.svg" alt="" width="75" height="60"/><h3>Another question?<br/><span>Ask about KampusOne.</span></h3><HelpButton/><p>For account or order issues, <Link href="/contact">contact our team</Link>.</p></aside>
  </div>
 </div></section>
}
