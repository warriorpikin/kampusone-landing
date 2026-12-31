import Image from 'next/image';
import s from './phone-preview.module.css';

// The top controls come from the app. These examples live only on the public
// website. No profiles, conversations or listings are created in the app.
const samples:Record<string,{start:number;heading:string;rows:string[][]}>={
 marketplace:{start:14,heading:'Shops near you',rows:[['LA','Lola’s kitchen','Rice bowls from ₦1,800','Food'],['IK','Ike Prints','Notes, binding and printouts','Printing'],['AS','Asha Essentials','Totes, water bottles and journals','Lifestyle'],['KL','Kalu Tech','Cables, chargers and cases','Tech']]},
 materials:{start:27,heading:'Recommended for you',rows:[['V','Mesh analysis','EEE 211   ·   Video   ·   18 min','Free'],['P','Applied mechanics','MEE 211   ·   Past questions','PDF'],['A','Thevenin’s theorem','EEE 211   ·   Audio   ·   12 min','Free'],['N','Vectors and forces','CVE 211   ·   Lecture notes','PDF']]},
 padi:{start:42,heading:'Rooms near campus',rows:[['AO','Ada O.','Ekosodin   ·   Two bedrooms','₦180k / year'],['TU','Tola U.','BDPA   ·   Shared flat','₦220k / year'],['NA','Nora A.','Ugbowo   ·   One room','₦150k / year']]},
 messages:{start:40,heading:'Recent chats',rows:[['FA','Favour A.','See you after the lab.','09:21'],['CS','Circuit study group','I shared the practice questions.','09:14'],['JE','James E.','Your order is ready for pickup.','08:52'],['DN','Deborah N.','Library by 4?','08:30']]},
 feed:{start:6,heading:'On campus',rows:[['FA','Favour A.','Who’s joining our revision group for circuits? We meet at the library by 4 pm.','8 min'],['EC','Engineering Club','Bring your projects to the demo session on Friday.','24 min'],['PO','Precious O.','Just finished my first week of classes!','1 h']]},
 events:{start:36,heading:'This week',rows:[['18','Campus market','Friday   ·   Main field, 10 am','Free'],['19','Design workshop','Saturday   ·   ICT hall, 11 am','₦500'],['20','Music on the lawn','Sunday   ·   Main field, 4 pm','Free']]},
 communities:{start:35,heading:'Your communities',rows:[['CE','Computer Engineering','Course updates and lab changes','200L'],['MR','Morning runners','Meet at the main field','Club'],['CC','Campus creatives','Photography and design','Club']]},
 notebooks:{start:32,heading:'Recent notebooks',rows:[['01','Circuit theory','3 notes   ·   2 past questions','Today'],['02','Applied mechanics','2 lecture slides','Yesterday'],['03','Engineering maths','4 notes   ·   1 quiz','Mon']]},
 library:{start:35,heading:'My purchases',rows:[['V','Circuit theory revision','Video   ·   4 lessons','Watch'],['P','Vectors in practice','PDF   ·   24 pages','Read']]},
 'pay-contribution':{start:27,heading:'Created by you',rows:[['EC','Engineering dinner','18 payments received','₦36,000'],['CB','Class books','12 payments received','₦12,000']]},
 rider:{start:45,heading:'Available deliveries',rows:[['01','Lola’s kitchen','Engineering to Main Gate','₦700'],['02','Ike Prints','Library to Hall 2','₦500']]},
 'study-time':{start:33,heading:'Recent activity',rows:[['01','Circuit theory','Practice questions','35 min'],['02','Calculus','Study group','50 min']]},
 'saved-learning':{start:35,heading:'Saved work',rows:[['A','Circuit theory','Audio lesson','15 min'],['Q','Statics','Practice quiz','10 questions']]},
 'exam-timetable':{start:17,heading:'Your upcoming exams',rows:[['09','Engineering Mathematics','Monday   ·   9 am   ·   Hall A','EEE 211'],['12','Circuit theory','Thursday   ·   2 pm   ·   LT 2','EEE 213'],['17','Applied Mechanics','Tuesday   ·   9 am   ·   Hall B','MEE 211']]},
 payment:{start:34,heading:'Your purchases',rows:[['V','Circuit theory','Tutorial   ·   Friday at 10 am','₦1,500'],['IK','Ike Prints','Ready to collect','₦2,500'],['LA','Lola’s kitchen','Delivered','₦1,800']]},
 withdrawals:{start:20,heading:'Available   ₦8,400',rows:[['₦','Processing','Three new orders','₦3,600'],['✓','Paid out','Last transfer   ·   Tuesday','₦5,000'],['BA','Payout account','Bank account ending in 0845','Manage'],['→','Request withdrawal','Minimum withdrawal   ₦1,500','Withdraw']]},
};
export function PhonePreview({slug,alt,eager=false}:{slug:string;alt:string;eager?:boolean}) {
 const sample=samples[slug];
 return <span className={s.phone+' phone-preview'}>
  <span className={s.display}>
   <Image className={s.shot} unoptimized alt={alt} src={'/docs/'+slug+(slug==='agents'?'.png':'.jpg')} width={585} height={1266} loading={eager?'eager':'lazy'}/>
   {sample&&<span className={s.examples} style={{top:sample.start+'%',bottom:['marketplace','feed','payment'].includes(slug)?'13%':'0%'}} aria-hidden="true">
    <b>{sample.heading}</b>
    {sample.rows.map(([id,title,detail,aside])=><span key={id} className={s.row}>
      <i>{id}</i><span><b>{title}</b><small>{detail}</small></span><em>{aside}</em>
    </span>)}
   </span>}
  </span>
 </span>;
}
