import {Icon,type IconName} from './icons';

/** What the phone shows at each hour. These are drawings of the app with sample names and numbers. */
const words=(text:string)=>text.split(' ').map((word,i)=><span key={i} data-word>{word} </span>);
const Avatar=({name,tone}:{name:string;tone:number})=><span className={`p-face p-face-${tone}`}>{name}</span>;

function Morning(){const tools:[IconName,string][]=[['calendar','Classes'],['map','Map'],['bag','Market'],['book','Notes']];return <div className="p-home">
 <p className="p-hello">Good morning,<strong>Osas</strong></p>
 <div className="p-next"><small>Next class</small><strong>COE 211</strong><span>LT 2 at 8:00</span><i/></div>
 <div className="p-tools">{tools.map(([icon,label])=><span key={label}><b><Icon name={icon}/></b>{label}</span>)}</div>
 <div className="p-row"><b className="p-badge"><Icon name="spark"/></b><span><strong>Ask Kira</strong><small>Pick up where you stopped</small></span></div>
 <div className="p-row"><b className="p-badge p-badge-2"><Icon name="ticket"/></b><span><strong>Career day</strong><small>Friday, main auditorium</small></span></div>
</div>;}
function Alarm(){return <div className="p-alarm"><span className="p-rings"><i/><i/><i/><b><Icon name="bell"/></b></span><strong>6:00</strong><p>Morning lecture</p><small>COE 211 in LT 2 at 8:00</small><div><span>Snooze</span><span>Stop</span></div></div>;}
export function Route(){return <div className="p-map"><svg viewBox="0 0 300 470" preserveAspectRatio="xMidYMid slice"><rect width="300" height="470" fill="#EEE6D8"/><path d="M-10 330C60 316 74 250 130 240S230 200 320 214M96-10C104 90 150 150 140 246S180 400 176 480M-10 120C60 130 140 96 310 110" stroke="#fff" strokeWidth="22" fill="none"/><path d="M212 300h74v62h-74ZM18 160h64v70H18ZM178 134h84v46h-84ZM16 372h92v60H16ZM22 26h54v62H22ZM176 20h100v60H176Z" fill="#DDCDB6"/><path d="M212 246h62v34h-62ZM30 262h50v34H30Z" fill="#B9CDA4"/>
 <path d="M54 424C96 404 150 420 168 392S146 300 144 262 170 214 220 206" stroke="#E9B18E" strokeWidth="9" strokeLinecap="round" fill="none"/><path className="p-path" pathLength="1" d="M54 424C96 404 150 420 168 392S146 300 144 262 170 214 220 206" stroke="#A8462E" strokeWidth="9" strokeLinecap="round" fill="none"/>
 <g className="p-pin" transform="translate(220 206)"><path d="M0 0C-16-20-22-28-22-40a22 22 0 1 1 44 0C22-28 16-20 0 0Z" fill="#A8462E"/><circle cy="-40" r="8" fill="#fff"/></g><circle className="p-dot" r="11" fill="#2F6F78" stroke="#fff" strokeWidth="5"/></svg>
 <div className="p-sheet"><small>Next class, 8:00</small><strong>Lecture Theatre 2</strong><span><Icon name="walk"/>6 min walk from Hall 2</span></div></div>;}
function Order(){return <div className="p-order"><div className="p-plate"><svg viewBox="0 0 220 150"><ellipse cx="110" cy="128" rx="92" ry="12" fill="#DDBFA0"/><circle cx="110" cy="74" r="68" fill="#fff"/><circle cx="110" cy="74" r="55" fill="#F1E4D3"/><path d="M62 84c0-28 20-44 46-44 24 0 44 14 48 38-6 28-28 40-48 40-26 0-46-12-46-34Z" fill="#D9672E"/><g fill="#F0954E"><circle cx="86" cy="66" r="4"/><circle cx="104" cy="58" r="4"/><circle cx="96" cy="84" r="4"/><circle cx="116" cy="78" r="4"/><circle cx="82" cy="96" r="4"/><circle cx="112" cy="102" r="4"/></g><path d="M124 60c16-8 36 2 34 20-2 16-22 26-34 16-10-10-12-30 0-36Z" fill="#8F4A24"/><path d="M130 66c8-4 20 0 20 10" stroke="#C67D45" strokeWidth="4" fill="none" strokeLinecap="round"/><path d="M70 102l22-8m-18 16 24-8" stroke="#F4C65B" strokeWidth="8" strokeLinecap="round"/></svg></div>
 <strong>Jollof and chicken</strong><p>Mama T, Campus Market</p>
 <dl><div><dt>Food</dt><dd>₦2,800</dd></div><div><dt>Delivery, 600 m</dt><dd>₦800</dd></div></dl>
 <div className="p-track"><span/><b><Icon name="bike"/></b></div><p className="p-eta">Your rider is on the way to Hall 2</p></div>;}
function Kira(){return <div className="p-kira"><p className="p-me">What is Thevenin’s theorem?</p><p className="p-kira-a">{words('Think of a black box with two terminals. However messy the inside is, outside you only meet one source and one resistance.')}</p><p className="p-sum" data-word>V = 12 × 8 / (4 + 8) = 8 V</p><p className="p-kira-a">{words('Your turn: what current flows through a 5 Ω load?')}</p><div className="p-ask"><span>Type your answer</span><b><Icon name="arrow"/></b></div></div>;}
function Evening(){return <div className="p-eve"><div className="p-stories">{[['You',0],['Ada',1],['Tobi',2],['Ife',3],['Emeka',4]].map(([n,t])=><span key={String(n)}><i><Avatar name={String(n).slice(0,1)} tone={Number(t)}/></i>{n}</span>)}</div>
 <div className="p-event"><svg viewBox="0 0 260 120" preserveAspectRatio="xMidYMid slice"><rect width="260" height="120" fill="#7F3625"/><path d="M0 120 60 0h30L60 120ZM120 120 130 0h34l24 120ZM230 120 190 0h34l50 120Z" fill="#E9AE4B" opacity=".5"/><g fill="#2A1712">{[8,34,62,88,116,142,170,198,224,250].map((x,i)=><path key={x} d={`M${x-13} 124v-${16+(i%3)*5}a13 13 0 0 1 26 0v30Z`}/>)}</g></svg><strong>Freshers’ night</strong><span>8:00 PM at the Student Centre</span><b>Get a ticket</b></div>
 <div className="p-row"><Avatar name="C" tone={2}/><span><strong>COE 200 level</strong><small>Tobi: past questions are up</small></span><em>3</em></div><div className="p-row"><Avatar name="A" tone={1}/><span><strong>Ada</strong><small>Save me a seat</small></span></div></div>;}
function Night(){const list:[IconName,string,string][]=[['bell','6:00','Wake up'],['calendar','8:00','COE 211, LT 2'],['book','11:00','MTH 211 test'],['people','16:00','Group study']];return <div className="p-night"><p>Tomorrow</p><strong>Four things, all set.</strong>{list.map(([icon,at,label])=><div key={at}><b><Icon name={icon}/></b><span>{at}</span><em>{label}</em><i><Icon name="check"/></i></div>)}</div>;}

const all=[Morning,Alarm,Route,Order,Kira,Evening,Night];
export function Screens(){return <>{all.map((Screen,i)=><div key={i} className="p-screen" data-screen={i} data-on={i===0?'':undefined}><Screen/></div>)}</>;}
