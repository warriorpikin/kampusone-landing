'use client';
import {useEffect,useRef,useState} from 'react';
import {Action,Arrow} from './buttons';

const moments = [
 ['8:00 am','Wake up to a class reminder.',0],
 ['8:45 am','Find the lecture hall on the map.',2],
 ['9:00 am','Take notes in class.',1],
 ['10:15 am','Ask Kira to explain the hard part.',6],
 ['11:30 am','Use the break to finish an essay.',7],
 ['12:30 pm','Order jollof for lunch.',3],
 ['1:45 pm','Next class in 15 minutes.',0],
 ['2:00 pm','Back in class for maths.',9],
 ['4:30 pm','Pack a customer’s order.',10],
 ['5:00 pm','Make a delivery on the way home.',4],
 ['7:00 pm','Study with Kira’s practice questions.',8],
 ['9:00 pm','Movie night with friends.',5],
 ['12:00 am','Set tomorrow’s alarm. Sleep.',11],
] as const;
const cells=[
 [0,0,512],[512,0,512],[1024,0,512],[0,512,512],[512,512,512],[1024,512,512],
 [0,0,512],[512,0,499],[1012,0,524],[0,512,479],[480,508,494],[976,508,560]
];
export function PrintObject({index}:{index:number}){
 const [x,y,w]=cells[index];
 const h=y===508?516:512;
 return <span className="print-object" style={{backgroundImage:'url(/campus/'+(index<6?'day':'evening')+'.webp)',backgroundSize:(153600/w)+'% '+(102400/h)+'%',backgroundPosition:(100*x/(1536-w))+'% '+(100*y/(1024-h))+'%',aspectRatio:w+'/'+h}}/>;
}

export function WideType({text}:{text:string}){
 return <svg viewBox="0 0 1000 114" role="img" aria-label={text} className="wide-type"><text x="-6" y="109" textLength="1008" lengthAdjust="spacingAndGlyphs" fill="currentColor">{text}</text></svg>
}

/** Draw a changing screen print with a bounded dot count on high-density screens. */
function dotField(canvas:HTMLCanvasElement){
 const ctx=canvas.getContext('2d'); if(!ctx)return;
 let last=0,frame=0,visible=false,t=0;
 const still=matchMedia('(prefers-reduced-motion: reduce)');
 const paint=(now:number)=>{
  frame=0;
  if(!visible||document.hidden)return;
  const paused=still.matches||canvas.parentElement?.hasAttribute('data-paused');
  if(!paused)frame=requestAnimationFrame(paint);
  if(now&&now-last<50)return;
  if(!paused)t+=Math.min(80,now-last)*.00048;
  last=now;
  const w=canvas.clientWidth,h=canvas.clientHeight,scale=Math.min(1.5,devicePixelRatio,2160/w);
  if(!w||!h)return;
  if(canvas.width!==Math.round(w*scale)||canvas.height!==Math.round(h*scale)){
    canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale);
    ctx.setTransform(scale,0,0,scale,0,0);
  }
  ctx.clearRect(0,0,w,h);
  const step=Math.max(5,Math.sqrt(w*h/25000)),cx=w*(w<h*.8?.55:.415),cy=h*(w<h*.8?.43:.39);
  const size=Math.min(w*.58,h*.78);
  const angle=Math.sin(t)*.18-.35,co=Math.cos(angle),si=Math.sin(angle);
  ctx.fillStyle='rgba(255,194,135,.68)';
  ctx.beginPath();
  for(let i=-1;i<=w/step;i++){
    const dx=(i*step-cx)/size;
    for(let j=-1;j<=h/step;j++){
     const dy=(j*step-cy)/size;
     const x=co*dx-si*dy,y=si*dx+co*dy;
     const bend=(y+.16*Math.sin(4*x+t*1.8))*2.2;
     const r=Math.sqrt(x*x+bend*bend);
     const wave=Math.sin(r*13-t*2.8);
     const weight=Math.max(0,1-r*1.02);
     if(!weight)continue;
     const radius=step*weight*(.13+.41*wave*wave);
     if(radius<.39)continue;
     ctx.moveTo(i*step+radius,j*step);ctx.arc(i*step,j*step,radius,0,Math.PI*2);
    }
  }
  ctx.fill();
 };
 const start=()=>{cancelAnimationFrame(frame);paint(0)};
 const io=new IntersectionObserver(([e])=>{visible=e.isIntersecting;start()});
 io.observe(canvas);
 const ro=new ResizeObserver(start);ro.observe(canvas);
 const mo=new MutationObserver(start);mo.observe(canvas.parentElement!,{attributes:true,attributeFilter:['data-paused']});
 document.addEventListener('visibilitychange',start);still.addEventListener('change',start);
 return ()=>{cancelAnimationFrame(frame);io.disconnect();mo.disconnect();ro.disconnect();document.removeEventListener('visibilitychange',start);still.removeEventListener('change',start)};
}

export function CampusDay(){
 const hero=useRef<HTMLElement>(null),canvas=useRef<HTMLCanvasElement>(null);
 const [step,setStep]=useState(0),[pause,setPause]=useState(false),[seen,setSeen]=useState(true);
 const [time,task,object]=moments[step];
 useEffect(()=>{
   const el=hero.current!,field=dotField(canvas.current!);
   const io=new IntersectionObserver(([e])=>setSeen(e.isIntersecting));io.observe(el);
   const motion=matchMedia('(prefers-reduced-motion: reduce)');
   function preference(){setPause(motion.matches)}
   preference();motion.addEventListener('change',preference);
   let id=0;
   function scroll(){
    id=0;
    const rect=el.getBoundingClientRect();
    const f=Math.max(0,Math.min(1,-rect.top/(rect.height-el.clientHeight*.72)));
    el.style.setProperty('--change',String(f));
   }
   function request(){if(!id)id=requestAnimationFrame(scroll)}
   scroll();addEventListener('scroll',request,{passive:true});addEventListener('resize',request);
   return ()=>{io.disconnect();field?.();motion.removeEventListener('change',preference);cancelAnimationFrame(id);removeEventListener('scroll',request);removeEventListener('resize',request)};
 },[]);
 useEffect(()=>{
  if(pause||!seen)return;
  const timer=setInterval(()=>{if(!document.hidden)setStep(s=>(s+1)%moments.length)},3600);
  return ()=>clearInterval(timer);
 },[pause,seen]);
 function move(delta:number){setPause(true);setStep(s=>(s+moments.length+delta)%moments.length)}
 return <section ref={hero} className="day-print" aria-label="A day with KampusOne" data-night-surface="" data-paused={pause?'':undefined}>
  <canvas ref={canvas} aria-hidden="true"/>
  <div className="print-wrap day-body">
   <div className="day-panel">
    <div className="day-art" aria-hidden="true"><div className="day-float" key={step}><div className={'art-'+object}><PrintObject index={object}/></div></div></div>
    <div className="day-message">
     <h1>Be a planned student. <span>Classes, study and campus life in one app.</span></h1>
    </div>
    <div className="day-demo">
     <div className="day-readout" key={step} aria-live={pause?'polite':'off'}><span>{time}</span><span>{task}</span></div>
     <div className="day-nav">
      <button aria-label="Previous activity" onClick={()=>move(-1)}><Arrow back/></button>
      <button aria-label={pause?'Play day':'Pause day'} onClick={()=>setPause(p=>!p)}><svg viewBox="0 0 20 20" width="16" height="16" fill="currentColor"><path d={pause?'M4 2 18 10 4 18Z':'M4 3h4v14H4zm8 0h4v14h-4z'}/></svg></button>
      <button aria-label="Next activity" onClick={()=>move(1)}><Arrow/></button>
      <div className="day-steps" aria-hidden="true">{moments.map(([t],i)=><i key={t} className={i<=step?'passed':''}/>)}</div>
     </div>
    </div>
    <div className="day-offer">
     <div className="day-from">Kira Squad <span>· Coming soon</span></div>
     <div className="day-cost">₦500<small> /student</small></div>
     <div className="go-row"><Action href="/download" hint="Free for students">Get the app</Action><Action href="#pricing" secondary>Explore plans</Action></div>
    </div>
   </div>
   <div className="slogan" aria-label="Already ready for school"><div><WideType text="ALREADY READY"/><WideType text="FOR SCHOOL"/></div></div>
  </div>
 </section>;
}
