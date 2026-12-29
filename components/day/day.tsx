"use client";
import {useEffect,useRef,type ReactNode} from 'react';

/** Two sky colours per hour, top and horizon. */
const skies=[['#F7B98B','#FDE8D2'],['#F9CFA4','#FFF0DC'],['#A9D6E2','#F3F3E6'],['#7FC4DB','#E6F3EE'],['#F0B062','#FCE7C0'],['#8E3524','#F0A262'],['#0F1C29','#34505F']] as const;
/** Where the sun is at each hour, as a share of the stage. */
const sun=[[.16,.62],[.2,.5],[.32,.24],[.5,.13],[.46,.3],[.3,.6],[.24,.95]] as const;
/** The clock on the phone, in minutes after midnight. */
const clock=[352,360,460,750,960,1200,1380];
const light=[1,1,1,1,1,.6,0];
const between=(list:readonly number[],at:number)=>{const i=Math.min(list.length-2,Math.floor(at)),t=at-i;return list[i]!+(list[i+1]!-list[i]!)*t;};
const last=skies.length-1;

export function Day({far,mid,lights,near,nearNight,rider,screens,children}:{far:ReactNode;mid:ReactNode;lights:ReactNode;near:ReactNode;nearNight:ReactNode;rider:ReactNode;screens:ReactNode;children:ReactNode}){
 const root=useRef<HTMLElement>(null);
 useEffect(()=>{
  const section=root.current!,stage=section.querySelector<HTMLElement>('.day-stage')!,get=<T extends Element=HTMLElement>(name:string)=>stage.querySelector<T>(name)!;
  const still=matchMedia('(prefers-reduced-motion: reduce)');
  const skyA=get('.day-sky-a'),skyB=get('.day-sky-b'),sunny=get('.day-sun'),moon=get('.day-moon'),stars=get('.day-stars'),shade=get('.day-shade'),phone=get('.day-phone'),time=get('.p-time'),clouds=get('.day-clouds'),nightPath=get('.day-near-night'),bike=get('.day-rider');
  const layers=[get('.day-far'),get('.day-mid'),get('.day-lights'),get('.day-near')],path=get<SVGPathElement>('.p-path'),dot=get<SVGCircleElement>('.p-dot'),track=get('.p-track'),spoken=[...stage.querySelectorAll<HTMLElement>('[data-word]')];
  const captions=[...stage.querySelectorAll<HTMLElement>('[data-caption]')],pictures=[...stage.querySelectorAll<HTMLElement>('[data-screen]')],length=path.getTotalLength();
  let goal=0,at=-1,frame=0,scene=-1,pair=-1,said=-1,width=0,height=0,travel:number[]=[];
  const measure=()=>{width=stage.clientWidth;height=stage.clientHeight;travel=layers.map(layer=>Math.max(0,layer.scrollWidth-width));read();};
  const read=()=>{const box=section.getBoundingClientRect(),room=box.height-height;goal=Math.max(0,Math.min(1,-box.top/Math.max(1,room)))*last;frame||=requestAnimationFrame(draw);};
  const draw=()=>{
   frame=0;
   // Follow the scroll softly, so a mouse wheel feels like walking and not like jumping.
   const calm=still.matches,next=calm?Math.round(goal):at<0?goal:Math.abs(goal-at)<.0015?goal:at+(goal-at)*.16;
   if(next===at)return;at=next;
   const now=Math.min(last,Math.round(at)),here=Math.min(last-1,Math.floor(at)),part=at-here,x=at/last,day=between(light,at);
   if(here!==pair){pair=here;for(const [sky,i] of [[skyA,here],[skyB,here+1]] as const)sky.style.background=`linear-gradient(${skies[i]![0]},${skies[i]![1]} 78%)`;}
   skyB.style.opacity=part.toFixed(3);
   const place=[between(sun.map(p=>p[0]),at),between(sun.map(p=>p[1]),at)];
   sunny.style.transform=`translate3d(${(place[0]!*width).toFixed(1)}px,${(place[1]!*height).toFixed(1)}px,0)`;sunny.style.opacity=Math.max(0,Math.min(1,5-at)).toFixed(3);
   const dark=Math.max(0,Math.min(1,(.52-day)*2));moon.style.opacity=dark.toFixed(3);stars.style.opacity=Math.max(0,Math.min(1,(.75-day)*1.350)).toFixed(3);moon.style.transform=`translate3d(0,${(day*60).toFixed(1)}px,0)`;shade.style.opacity=((1-day)*.7).toFixed(3);layers[2]!.style.opacity=Math.min(1,(1-day)*2.300).toFixed(3);nightPath.style.opacity=(1-day).toFixed(3);
   if(!calm)layers.forEach((layer,i)=>{layer.style.transform=`translate3d(${(-travel[i]!*x).toFixed(1)}px,0,0)`;});
   clouds.style.transform=`translate3d(${(-x*width*.7).toFixed(1)}px,0,0)`;clouds.style.opacity=(day*.9).toFixed(2);
   const rise=Math.max(0,1-at*1.350),sink=width<860?Math.max(0,Math.min(1,(at-5.250)/.6))*13:0;phone.style.transform=calm?`translate3d(0,${width<860&&rise?30:sink}%,0)`:`translate3d(0,${(rise*rise*30+sink).toFixed(2)}%,0) rotate(${((Math.sin(at*1.900)*1.100)+rise*5).toFixed(2)}deg)`;
   const ride=(at-2.450)/1.150;bike.style.visibility=ride>0&&ride<1&&!calm?'visible':'hidden';bike.style.transform=`translate3d(${(ride*(width+340)-280).toFixed(1)}px,${(Math.sin(ride*46)*1.800).toFixed(1)}px,0)`;
   const minutes=Math.round(between(clock,at));time.textContent=Math.floor(minutes/60)+':'+String(minutes%60).padStart(2,'0');
   // Things that move inside a screen follow the scroll while that screen is up.
   const inside=(i:number)=>calm?1:Math.max(0,Math.min(1,(at-i+.44)/.56));
   const walked=inside(2),point=path.getPointAtLength(length*walked);path.style.strokeDashoffset=String(1-walked);dot.setAttribute('cx',String(point.x));dot.setAttribute('cy',String(point.y));
   track.style.setProperty('--go',inside(3).toFixed(3));
   const heard=Math.round(inside(4)*spoken.length);if(heard!==said){spoken.forEach((word,i)=>word.toggleAttribute('data-on',i<heard));said=heard;}
   if(now!==scene){scene=now;stage.dataset.scene=String(now);document.documentElement.toggleAttribute('data-night',now>4);captions.forEach((item,i)=>{item.toggleAttribute('data-on',i===now);item.toggleAttribute('inert',i!==now);});pictures.forEach((item,i)=>item.toggleAttribute('data-on',i===now));}
   if(at!==goal)frame=requestAnimationFrame(draw);
  };
  measure();
  const size=new ResizeObserver(measure);size.observe(stage);
  addEventListener('scroll',read,{passive:true});still.addEventListener('change',read);
  return()=>{size.disconnect();removeEventListener('scroll',read);still.removeEventListener('change',read);cancelAnimationFrame(frame);document.documentElement.removeAttribute('data-night');};
 },[]);
 return <section ref={root} className="day" aria-label="A day with KampusOne"><div className="day-stage" data-scene="0">
  <div className="day-sky-a"/><div className="day-sky-b"/><div className="day-stars"/><div className="day-moon"/><div className="day-sun"/>
  <svg className="day-clouds" viewBox="0 0 1600 220" aria-hidden="true"><g fill="#fff"><path d="M120 150q-44 0-44-30t40-30q8-42 54-42 40 0 52 34 48-8 56 30 4 38-44 38Z" opacity=".8"/><path d="M760 96q-34 0-34-23t31-23q6-32 42-32 31 0 40 26 37-6 43 23 3 29-34 29Z" opacity=".65"/><path d="M1240 176q-48 0-48-32t43-32q9-46 59-46 44 0 57 37 52-9 61 32 4 41-48 41Z" opacity=".75"/></g></svg>
  <div className="day-layer day-far">{far}</div><div className="day-layer day-mid">{mid}</div><div className="day-shade"/><div className="day-layer day-lights">{lights}</div>
  <div className="day-phone" aria-hidden="true"><div className="p-body"><div className="p-bar"><span className="p-time">5:52</span><i/><span className="p-signal"><b/><b/><b/></span></div>{screens}</div></div>
  <div className="day-rider" aria-hidden="true">{rider}</div>
  <div className="day-layer day-near">{near}<div className="day-near-night">{nearNight}</div></div>
  <div className="day-captions">{children}</div>
 </div></section>;
}
