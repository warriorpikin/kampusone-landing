import type {ReactNode} from 'react';

/**
 * The campus that slides past while a day goes by. One long drawing, made of plain shapes:
 * hostel, main gate, lecture theatre, buka and shops, library, student centre, hostel again.
 * Ground level is y=470 in every layer, so the layers can move at different speeds.
 */
const day={wall:'#EBCBA6',wall2:'#DDA67F',brick:'#BF6A46',clay:'#A8462E',deep:'#7F3625',cream:'#F8EAD7',shade:'#B27A59',glass:'#8FB9BE',glass2:'#6E9EA6',steel:'#51616A',leaf:'#4F8460',leaf2:'#356A50',leaf3:'#83AC7A',trunk:'#8A5A3E',gold:'#E9AE4B'};
const times=<T,>(n:number,draw:(i:number)=>T)=>Array.from({length:n},(_,i)=>draw(i));

function Tree({x,s=1}:{x:number;s?:number}){return <g transform={`translate(${x} 470) scale(${s})`}><path d="M-7 0C-5-34-6-54-4-84H5C6-52 6-32 10 0Z" fill={day.trunk}/><path d="M0-66 24-96M0-58-24-88" stroke={day.trunk} strokeWidth="6" strokeLinecap="round"/><g fill={day.leaf2}><circle cx="-34" cy="-104" r="34"/><circle cx="34" cy="-106" r="36"/><circle cx="0" cy="-140" r="42"/></g><g fill={day.leaf}><circle cx="-22" cy="-116" r="30"/><circle cx="26" cy="-122" r="30"/><circle cx="-4" cy="-150" r="31"/></g><g fill={day.leaf3}><circle cx="-30" cy="-128" r="11"/><circle cx="10" cy="-160" r="13"/><circle cx="36" cy="-134" r="9"/></g></g>;}
function Palm({x,s=1,flip=false}:{x:number;s?:number;flip?:boolean}){const leaf='M0 0C26-26 62-28 92-4C62-14 34-10 0 6Z';return <g transform={`translate(${x} 470) scale(${flip?-s:s} ${s})`}><path d="M-6 0C-2-60 0-118 14-176L24-174C14-116 12-58 9 0Z" fill={day.trunk}/>{times(9,i=><path key={i} d={`M${-3+i*1.9}-${18+i*17}h12`} stroke={day.deep} strokeWidth="1.6" opacity=".45"/>)}<g transform="translate(19 -176)">{[-168,-140,-112,-76,-42,-12,14].map((a,i)=><path key={a} d={leaf} transform={`rotate(${a}) scale(${i%2?1:.9})`} fill={i%2?day.leaf:day.leaf2}/>)}<circle r="8" fill={day.gold}/><circle cx="8" cy="6" r="6" fill={day.brick}/></g></g>;}
function Lamp({x}:{x:number}){return <g transform={`translate(${x} 470)`} stroke={day.steel} strokeWidth="5" fill="none" strokeLinecap="round"><path d="M0 0V-150Q0-168 18-168H34"/><path d="M-9 0H9" strokeWidth="7"/><path d="M28-164h16" strokeWidth="8"/></g>;}

function Hostel({x,floors=4,w=430,tower=true}:{x:number;floors?:number;w?:number;tower?:boolean}){
 const h=58,top=470-floors*h-14,rooms=Math.floor(w/54);
 return <g transform={`translate(${x} 0)`}>
  <rect y={top} width={w} height={470-top} fill={day.wall}/>
  {times(floors,f=>{const y=top+14+f*h;return <g key={f}><rect y={y+4} width={w} height="42" fill={day.shade}/>{times(rooms,r=><g key={r} transform={`translate(${14+r*54} ${y+8})`}><rect width="15" height="38" fill={day.deep}/><rect x="21" y="4" width="21" height="17" fill={day.cream}/><path d="M31.500 4v17M21 12.500h21" stroke={day.shade} strokeWidth="1.500"/></g>)}
   <rect y={y+28} width={w} height="18" fill={day.wall} opacity=".9"/>{times(Math.floor(w/10),n=><rect key={n} x={3+n*10} y={y+30} width="4" height="14" fill={day.shade} opacity=".55"/>)}<rect y={y+46} width={w} height="12" fill={day.cream}/></g>;})}
  <g transform={`translate(0 ${top+14+h+22})`}>{[['#3E7F86',70],['#F8EAD7',92],['#E9AE4B',116],['#A8462E',236],['#F8EAD7',258],['#7AA66F',280]].map(([c,at])=><path key={String(at)} d={`M${at} 4h18l-2 24h-14Z`} fill={String(c)}/>)}</g>
  <rect x="-10" y={top-8} width={w+20} height="16" fill={day.clay}/>
  {tower?<g transform={`translate(${w-4} ${top-46})`}><rect width="74" height={470-top+46} fill={day.wall2}/>{times(floors*4,r=>times(4,c=><rect key={`${r}-${c}`} x={13+c*13} y={26+r*15} width="8" height="9" fill={day.deep} opacity=".55"/>))}<rect x="-6" y="-8" width="86" height="12" fill={day.clay}/></g>:null}
 </g>;
}
function Tank({x}:{x:number}){return <g transform={`translate(${x} 470)`}><path d="M8 0 16-168M72 0 64-168M12-60H68M14-116H66M12-58 66-116M68-58 14-116" stroke={day.steel} strokeWidth="5" fill="none"/><rect x="2" y="-176" width="76" height="9" fill={day.steel}/><path d="M8-176v-54q0-14 32-14t32 14v54Z" fill="#2F5964"/><path d="M8-216h64M8-196h64" stroke="#21444E" strokeWidth="4"/></g>;}
function Gate({x}:{x:number}){return <g transform={`translate(${x} 470)`}>
 {times(9,i=><rect key={i} x={-150+i*14} y="-78" width="5" height="78" fill={day.steel}/>)}<rect x="-154" y="-84" width="126" height="7" fill={day.steel}/>{times(9,i=><rect key={i} x={334+i*14} y="-78" width="5" height="78" fill={day.steel}/>)}<rect x="330" y="-84" width="126" height="7" fill={day.steel}/>
 <rect x="-30" y="-226" width="54" height="226" fill={day.cream}/><rect x="276" y="-226" width="54" height="226" fill={day.cream}/><rect x="6" y="-226" width="18" height="226" fill={day.wall}/><rect x="312" y="-226" width="18" height="226" fill={day.wall}/>
 <path d="M-42-226H342V-284Q150-332-42-284Z" fill={day.clay}/><path d="M24-226Q150-300 276-226Z" fill={day.deep}/>
 <text x="150" y="-262" textAnchor="middle" fontFamily="var(--display)" fontSize="26" letterSpacing="2" fill={day.cream}>MAIN GATE</text>
 <g><rect x="18" y="-58" width="13" height="58" fill={day.gold}/><path d="M24-50 258-62" stroke={day.cream} strokeWidth="9"/><path d="M56-51.700l30-1.500M118-54.800l30-1.500M180-58l30-1.500" stroke={day.clay} strokeWidth="9"/></g></g>;}
function Theatre({x}:{x:number}){return <g transform={`translate(${x} 470)`}>
 <path d="M0 0V-168L390-262V0Z" fill={day.brick}/><path d="M-12-160 400-260V-282L-12-184Z" fill={day.clay}/>
 {times(17,i=><path key={i} d={`M${24+i*21} 0V${-150-i*5.05}h9V0Z`} fill={day.cream}/>)}<rect x="0" y="-60" width="390" height="16" fill={day.deep} opacity=".4"/>
 <rect x="150" y="-84" width="106" height="84" fill={day.deep}/><path d="M203-84V0" stroke={day.cream} strokeWidth="3"/><rect x="136" y="-98" width="134" height="16" fill={day.cream}/><path d="M128 0h150v-7H128Zm8-7h134v-7H136Z" fill={day.wall}/>
 <rect x="300" y="-226" width="68" height="40" fill={day.cream}/><text x="334" y="-198" textAnchor="middle" fontFamily="var(--display)" fontSize="25" fill={day.clay}>LT 2</text></g>;}
function Stall({x,a,b,w=140,name}:{x:number;a:string;b:string;w?:number;name:string}){const n=7,s=w/n;return <g transform={`translate(${x} 470)`}>
 <rect y="-124" width={w} height="124" fill={day.wall}/><rect x="10" y="-86" width={w-20} height="44" fill={day.deep}/>
 {times(5,i=><g key={i}><rect x={18+i*((w-36)/5)} y={-68+(i%2)*4} width="13" height={26-(i%2)*4} fill={[day.gold,day.leaf3,day.brick,day.cream,day.glass][i]}/></g>)}<rect x="4" y="-44" width={w-8} height="9" fill={day.cream}/><rect x="14" y="-30" width={w-28} height="30" fill={day.wall2}/>
 {times(n,i=><path key={i} d={`M${-6+i*(s+1.7)}-128h${s+1.7}v24q0 ${s/2} ${-(s+1.7)/2} ${s/2}t${-(s+1.7)/2} ${-s/2}Z`} fill={i%2?a:b}/>)}
 <rect x="12" y="-156" width={w-24} height="26" fill={a}/><text x={w/2} y="-137" textAnchor="middle" fontFamily="var(--display)" fontSize="16" fill="#FFF7EC">{name}</text></g>;}
function Umbrella({x,a}:{x:number;a:string}){return <g transform={`translate(${x} 470)`}><path d="M0 0V-150" stroke={day.steel} strokeWidth="5"/><path d="M-76-112Q-62-178 0-182Q62-178 76-112Q57-124 38-112Q19-124 0-112Q-19-124-38-112Q-57-124-76-112Z" fill={a}/><path d="M-38-112Q-34-166 0-182Q34-166 38-112Q19-124 0-112Q-19-124-38-112Z" fill="#FFF4E3"/><path d="M-46-46H46v7H-46Zm6 7h6V0h-6Zm74 0h6V0h-6Z" fill={day.trunk}/><rect x="-26" y="-60" width="15" height="14" fill={day.gold}/><circle cx="8" cy="-54" r="8" fill={day.brick}/><circle cx="24" cy="-54" r="8" fill={day.leaf}/></g>;}
/** The yellow three-wheeler every campus knows. */
function Keke({x}:{x:number}){return <g transform={`translate(${x} 470)`}><path d="M8-22 12-96Q14-116 34-118H122Q134-118 140-104L158-58Q174-54 174-38V-20H8Z" fill={day.gold}/><path d="M8-44H174v12H8Z" fill={day.leaf2}/><path d="M104-108H120Q128-108 132-98L146-62H104Z" fill={day.glass}/><path d="M28-104H92v40H28Z" fill="#5B3A2A"/><path d="M28-64H92v8H28Z" fill={day.deep}/><circle cx="36" cy="-14" r="15" fill="#2A2523"/><circle cx="36" cy="-14" r="6" fill={day.cream}/><circle cx="150" cy="-14" r="15" fill="#2A2523"/><circle cx="150" cy="-14" r="6" fill={day.cream}/><circle cx="170" cy="-46" r="5" fill="#FFF4D8"/></g>;}
function Library({x}:{x:number}){return <g transform={`translate(${x} 470)`}>
 <rect x="70" y="-306" width="420" height="120" fill={day.wall}/>{times(9,i=><g key={i} transform={`translate(${90+i*43} -290)`}><rect width="28" height="86" fill={day.glass2}/><path d="M0 28h28M0 57h28M14 0v86" stroke={day.cream} strokeWidth="3"/></g>)}<rect x="60" y="-318" width="440" height="15" fill={day.clay}/>
 <rect x="0" y="-196" width="560" height="196" fill={day.wall2}/>{times(6,i=><rect key={i} x={52+i*82} y="-138" width="46" height="106" fill={day.deep}/>)}{times(6,i=><path key={i} d={`M${58+i*82}-132h34v48h-34Z`} fill={day.glass}/>)}
 <rect x="-14" y="-206" width="588" height="36" fill={day.cream}/><text x="280" y="-180" textAnchor="middle" fontFamily="var(--display)" fontSize="25" letterSpacing="7" fill={day.clay}>LIBRARY</text>
 {times(7,i=><g key={i} transform={`translate(${8+i*87} 0)`}><rect y="-170" width="22" height="150" fill="#FFF7EC"/><rect x="15" y="-170" width="7" height="150" fill={day.wall}/><rect x="-5" y="-26" width="32" height="8" fill={day.cream}/></g>)}
 <path d="M-26 0H586v-9H-26Zm12-9H574v-9H-14Z" fill={day.wall}/></g>;}
function Centre({x}:{x:number}){return <g transform={`translate(${x} 470)`}>
 <path d="M0-34V-150Q190-300 380-150V-34Z" fill={day.deep}/><path d="M28-34V-140Q190-262 352-140V-34Z" fill="#5A2A20"/><path d="M-16-140Q190-318 396-140L380-126Q190-290 0-126Z" fill={day.brick}/>
 <rect x="-20" y="-38" width="420" height="38" fill={day.wall2}/>{times(14,i=><rect key={i} x={-14+i*30} y="-30" width="18" height="24" fill={day.shade} opacity=".6"/>)}
 <rect x="104" y="-188" width="172" height="46" fill={day.gold}/><text x="190" y="-156" textAnchor="middle" fontFamily="var(--display)" fontSize="27" fill={day.deep}>TONIGHT</text>
 <g fill="#2A1712"><rect x="48" y="-104" width="34" height="66"/><rect x="298" y="-104" width="34" height="66"/><circle cx="65" cy="-84" r="9" fill="#6D4637"/><circle cx="65" cy="-56" r="12" fill="#6D4637"/><circle cx="315" cy="-84" r="9" fill="#6D4637"/><circle cx="315" cy="-56" r="12" fill="#6D4637"/></g>
 <path d="M190-38V-92" stroke="#D9C6B4" strokeWidth="4"/><circle cx="190" cy="-96" r="7" fill="#D9C6B4"/></g>;}
function Bench({x}:{x:number}){return <g transform={`translate(${x} 470)`} fill={day.trunk}><rect y="-26" width="86" height="7"/><rect y="-44" width="86" height="6"/><rect x="8" y="-26" width="6" height="26"/><rect x="72" y="-26" width="6" height="26"/><rect x="8" y="-46" width="5" height="22"/><rect x="73" y="-46" width="5" height="22"/></g>;}

/** Students in flat shapes. "face" picks a skin tone, "top" the shirt. */
const skin=['#5B3628','#7A4A35','#48291F'];
function Person({x,top,face=0,bag,gown=false,sit=false,flip=false}:{x:number;top:string;face?:number;bag?:string;gown?:boolean;sit?:boolean;flip?:boolean}){const s=skin[face%3];return <g transform={`translate(${x} ${sit?452:470}) scale(${flip?-1:1} 1)`}>
 {bag?<path d="M-19-72q-9 2-9 14v16q0 6 6 6h8Z" fill={bag}/>:null}
 {sit?<path d="M-10-34H22v12H-10ZM12-34h10V18H12Z" fill="#33424B"/>:gown?<path d="M-13-40-19-2H19L13-40Z" fill={top}/>:<path d="M-11-40H11L9 0H1L0-28-3 0H-11Z" fill="#33424B"/>}
 <path d="M-14-70Q-13-80-4-81H4Q13-80 14-70L12-36H-12Z" fill={top}/><path d={sit?'M12-70 24-50 20-46 6-60Z':'M12-72 19-50 16-38 11-40 12-52Z'} fill={s}/>
 <rect x="-4" y="-88" width="8" height="9" fill={s}/><circle cy="-96" r="11" fill={s}/><path d={gown?'M-13-95Q-15-111 0-112Q15-111 13-95L15-84Q9-80 9-96 0-103-9-96-9-80-15-84Z':'M-11-97Q-11-109 0-109Q11-109 11-97 4-104-11-97Z'} fill="#1E1614"/>{sit?<path d="M10-58h20v14H10Z" fill="#FFF4E3"/>:null}</g>;}
/** Crosses the path in front of the phone at lunch time. */
export function Rider(){return <svg viewBox="0 0 230 170" width="230" height="170" aria-hidden="true" focusable="false">
 <circle cx="44" cy="136" r="27" fill="#241E1C"/><circle cx="44" cy="136" r="14" fill="#D8C7B5"/><circle cx="184" cy="136" r="27" fill="#241E1C"/><circle cx="184" cy="136" r="14" fill="#D8C7B5"/>
 <path d="M44 136 74 108H128L152 134 176 92" stroke="#A8462E" strokeWidth="11" fill="none" strokeLinecap="round" strokeLinejoin="round"/><path d="M184 136 168 78 152 68" stroke="#51616A" strokeWidth="8" fill="none" strokeLinecap="round"/><path d="M74 100H134Q150 98 156 88L150 112H84Z" fill="#7F3625"/><path d="M58 92H122v11H58Z" fill="#241E1C"/><circle cx="180" cy="86" r="8" fill="#FFF0C6"/>
 <path d="M22 34H76V90H22Z" fill="#E9AE4B"/><path d="M22 34H76v11H22Z" fill="#C98B2F"/><g transform="translate(35 53) scale(.14)" fill="#7F3625"><path d="M38 22Q38 16 44 16H76Q82 16 82 22V47Q82 52 78 57L62 73Q58 77 62 82L104 132Q109 139 101 139H44Q38 139 38 133Z"/><path d="M125 18Q129 14 135 14H150Q156 14 156 20V135Q156 141 150 141H134Q128 141 128 135V75Q128 69 123 74L111 84Q105 89 99 84Q94 79 99 74Z"/></g>
 <path d="M88 96 104 92 128 96 136 126 124 130 114 106 94 108Z" fill="#33424B"/><path d="M122 124h20v9h-20Z" fill="#241E1C"/><path d="M84 96 90 50Q94 40 106 41 118 43 118 56L112 94Z" fill="#2F6F78"/><path d="M106 52 134 72 154 70" stroke="#2F6F78" strokeWidth="11" fill="none" strokeLinecap="round" strokeLinejoin="round"/><circle cx="154" cy="70" r="6" fill="#5B3628"/>
 <path d="M100 30h12v14h-12Z" fill="#5B3628"/><path d="M90 24Q90 4 108 4 126 5 127 22L126 32H96Q90 30 90 24Z" fill="#A8462E"/><path d="M110 16H127L126 28H112Q108 24 110 16Z" fill="#CFE3E4"/></svg>;}

export const world=5400;
/** Everything along the path with where it starts and ends, so another page can show one part of the campus. */
const along:[number,number,(key:number)=>ReactNode][]=[
 [0,130,k=><Palm key={k} x={36} s={.95}/>],[80,600,k=><Hostel key={k} x={90}/>],[620,706,k=><Tank key={k} x={626}/>],[700,850,k=><Tree key={k} x={776} s={1.05}/>],[850,900,k=><Lamp key={k} x={858}/>],
 [900,1520,k=><Gate key={k} x={1060}/>],[1518,1932,k=><Theatre key={k} x={1530}/>],[1120,1180,k=><Person key={k} x={1150} top="#2F6F78" bag="#7F3625"/>],[1166,1226,k=><Person key={k} x={1196} top="#E9AE4B" face={1} gown bag="#356A50"/>],[1610,1670,k=><Person key={k} x={1640} top="#F8EAD7" face={2} bag="#A8462E" flip/>],[1400,1560,k=><Palm key={k} x={1486} s={.8} flip/>],[1910,2040,k=><Tree key={k} x={1972} s={.9}/>],
 [2050,2206,k=><Stall key={k} x={2060} a={day.clay} b="#FFF4E3" name="Mama T"/>],[2212,2370,k=><Stall key={k} x={2222} a={day.leaf2} b="#FFF4E3" name="Fresh"/>],[2360,2520,k=><Umbrella key={k} x={2440} a={day.gold}/>],[2176,2236,k=><Person key={k} x={2206} top="#C35D38" face={2} gown/>],[2342,2402,k=><Person key={k} x={2372} top="#4F8460" face={1} flip bag="#33424B"/>],[2540,2716,k=><Keke key={k} x={2540}/>],[2734,2904,k=><Stall key={k} x={2744} a="#2F6F78" b="#FFF4E3" w={150} name="Gadgets"/>],
 [2884,3050,k=><Tree key={k} x={2966} s={1.15}/>],[3034,3650,k=><Library key={k} x={3060}/>],[3664,3752,k=><Bench key={k} x={3664}/>],[3664,3726,k=><Person key={k} x={3694} top="#A8462E" face={1} sit/>],[3540,3600,k=><Person key={k} x={3570} top="#8FB9BE" bag="#7F3625"/>],[3664,3820,k=><Tree key={k} x={3740} s={1.05}/>],[3796,3850,k=><Lamp key={k} x={3806}/>],
 [3930,4350,k=><Centre key={k} x={3950}/>],[3870,3930,k=><Person key={k} x={3900} top="#E9AE4B" face={2} gown/>],[3906,3966,k=><Person key={k} x={3936} top="#2F6F78" flip/>],[4342,4402,k=><Person key={k} x={4372} top="#C35D38" face={1}/>],[4310,4510,k=><Palm key={k} x={4408} s={1.02}/>],[4430,4570,k=><Tree key={k} x={4500} s={.86}/>],[4560,4640,k=><Tank key={k} x={4560}/>],[4680,5260,k=><Hostel key={k} x={4690} floors={4} w={484}/>],
];
export function Buildings({from=0,to=world}:{from?:number;to?:number}={}){return <svg viewBox={`${from} 0 ${to-from} 480`} width={to-from} height="480" aria-hidden="true" focusable="false">{along.map(([start,end,draw],i)=>end>from&&start<to?draw(i):null)}</svg>;}

const warm='#FFD58A';
/** Everything that is lit after dark. It sits above the night shade and moves with the buildings. */
export function Lights({from=0,to=world}:{from?:number;to?:number}={}){const hostel=(x:number,w:number,skip:number)=>times(4,f=>times(Math.floor(w/54),r=>(r*7+f*5)%skip===0?null:<rect key={`${x}-${f}-${r}`} x={x+35+r*54} y={470-4*58+8+f*58+4} width="21" height="17" fill={warm}/>));
 return <svg viewBox={`${from} 0 ${to-from} 480`} width={to-from} height="480" aria-hidden="true" focusable="false"><defs><radialGradient id="glow"><stop offset="0" stopColor={warm} stopOpacity=".75"/><stop offset=".35" stopColor={warm} stopOpacity=".22"/><stop offset="1" stopColor={warm} stopOpacity="0"/></radialGradient></defs>
 {[892,3840].map(x=><g key={x}><circle cx={x+2} cy="306" r="120" fill="url(#glow)"/><rect x={x-8} y="302" width="18" height="8" fill="#FFF2CF"/></g>)}
 {times(9,i=><rect key={i} x={3150+i*43} y="180" width="28" height="86" fill={warm} opacity={i%3===1?.35:.85}/>)}{times(6,i=><path key={i} d={`M${3118+i*82} 338h34v48h-34Z`} fill={warm}/>)}
 <ellipse cx="4140" cy="380" rx="230" ry="130" fill="url(#glow)"/><path d="M4010 330 4080 432H4200L4270 330" fill={warm} opacity=".16"/>
 <path d="M3840 330Q3920 380 3990 316M4290 316Q4356 384 4430 312" stroke="#F2D9B0" strokeWidth="2" fill="none"/>{[[3860,341],[3890,352],[3920,354],[3950,345],[3976,328],[4304,328],[4330,345],[4358,352],[4388,346],[4414,328]].map(([x,y])=><g key={x}><circle cx={x} cy={y} r="17" fill="url(#glow)"/><circle cx={x} cy={y} r="4.500" fill="#FFF0C6"/></g>)}
 {hostel(4690,484,4)}</svg>;}

export const farWorld=2700;
export function Far(){const c=['#E3BE9B','#D9AE88','#CDA07B'];return <svg viewBox={`0 0 ${farWorld} 480`} width={farWorld} height="480" aria-hidden="true" focusable="false">
 <path d="M0 470V372Q180 300 420 356T860 338Q1040 288 1260 350T1720 332Q1960 280 2180 344T2700 330V470Z" fill="#C8B08F" opacity=".5"/><path d="M0 470V412Q240 356 520 400T1080 388Q1330 350 1600 398T2140 384Q2420 352 2700 396V470Z" fill="#A9AE86" opacity=".62"/>
 {[[210,96,130],[330,66,190],[640,150,96],[900,70,164],[985,110,120],[1330,92,176],[1440,150,104],[1790,74,190],[1880,128,116],[2210,150,132],[2390,70,186],[2480,116,112]].map(([x,w,h],i)=><g key={x} transform={`translate(${x} ${470-h!})`}><rect width={w} height={h} fill={c[i%3]}/>{times(Math.floor(h!/26),r=>times(Math.floor(w!/20),n=><rect key={`${r}-${n}`} x={7+n*20} y={10+r*26} width="9" height="11" fill="#F6E2C6" opacity=".6"/>))}<rect x="-3" y="-5" width={w!+6} height="6" fill={c[(i+1)%3]}/></g>)}
 <g transform="translate(1190 470)" stroke="#9C8C80" strokeWidth="4" fill="none"><path d="M-22 0-5-250H5L22 0M-18-60H18M-14-120H14M-10-180H10M-18-60 14-120M18-60-14-120"/><circle cy="-256" r="6" fill="#C5583A" stroke="none"/></g></svg>;}

/** The path in front of the phone. Drawn twice, once for daylight and once for night. */
export const nearWorld=6600;
export function Near({night=false,to=nearWorld}:{night?:boolean;to?:number}){const g=night?{earth:'#3A2A28',edge:'#4C3631',grass:'#20403A',grass2:'#2C544A',leaf:'#1B3630',post:'#1B262C'}:{earth:'#C2784F',edge:'#D8946A',grass:'#4C8159',grass2:'#6FA06B',leaf:'#2F6148',post:'#3D4A50'};
 const tuft=(x:number,s:number)=><path key={x} transform={`translate(${x} 78) scale(${s})`} d="M-26 0C-24-20-34-30-40-34-24-32-16-20-14-8-14-28-20-42-24-50-8-40-2-22 0-8 4-30 12-42 22-50 16-34 14-20 14-8 20-22 30-30 42-32 32-24 28-12 26 0Z" fill={x%3?g.grass:g.grass2}/>;
 const bush=(x:number,s:number)=><g key={x} transform={`translate(${x} 92) scale(${s})`} fill={g.leaf}><circle cx="-60" cy="-22" r="42"/><circle cx="0" cy="-48" r="56"/><circle cx="62" cy="-20" r="44"/><circle cx="-26" cy="-52" r="34" fill={g.grass}/><circle cx="30" cy="-58" r="28" fill={g.grass}/></g>;
 return <svg viewBox={`0 0 ${to} 200`} width={to} height="200" aria-hidden="true" focusable="false">
 {[180,1020,1880,2620,3300,4180,5020,5900,6480].map((x,i)=>x<to+90?bush(x,.5+(i%3)*.16):null)}
 <path d={`M0 200V96Q${times(12,i=>`${i*550+275} ${i%2?80:104} ${(i+1)*550} 92`).join(' ')}V200Z`} fill={g.edge}/><path d={`M0 200V122H${nearWorld}V200Z`} fill={g.earth}/>
 {times(34,i=>80+i*196<to+60?tuft(80+i*196+(i%4)*22,.7+(i%3)*.24):null)}{times(40,i=>60+i*166>to?null:<ellipse key={i} cx={60+i*166} cy={146+(i%4)*12} rx={14+(i%3)*9} ry="3" fill={g.edge} opacity=".55"/>)}
 {[640,1560,2420,3700,4640,5560].filter(x=>x<to).map(x=><g key={x} transform={`translate(${x} 100)`} stroke={g.post} strokeWidth="9" strokeLinecap="round"><path d="M0 0V-46M70 0V-46"/><path d="M-20-34H92" strokeWidth="7"/></g>)}
 </svg>;}
