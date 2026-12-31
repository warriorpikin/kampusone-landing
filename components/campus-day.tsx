'use client';
import {useEffect,useRef} from 'react';
import {Action} from './buttons';
import {campusGlass} from './campus-glass';

const cells=[
 [0,0,512],[512,0,512],[1024,0,512],[0,512,512],[512,512,512],[1024,512,512],
 [0,0,512],[512,0,499],[1012,0,524],[0,512,479],[480,508,494],[976,508,560]
];
export function PrintObject({index}:{index:number}){
 const [x,y,w]=cells[index];
 const h=y===508?516:512;
 return <span className="print-object" style={{backgroundImage:'url(/campus/'+(index<6?'day':'evening')+'.webp)',backgroundSize:(153600/w)+'% '+(102400/h)+'%',backgroundPosition:(100*x/(1536-w))+'% '+(100*y/(1024-h))+'%',aspectRatio:w+'/'+h}}/>;
}

export function CampusDay(){
 const hero=useRef<HTMLElement>(null);
 useEffect(()=>{
   const el=hero.current!;
   const dispose=campusGlass(el);
   let id=0;
   function scroll(){
     id=0;
     const rect=el.getBoundingClientRect();
     const p=Math.max(0,Math.min(1,-rect.top/(rect.height*.28)));
     el.style.setProperty('--change',String(p*p*(3-2*p)));
   }
   function request(){if(!id)id=requestAnimationFrame(scroll)}
   scroll();addEventListener('scroll',request,{passive:true});addEventListener('resize',request);
   return ()=>{dispose();cancelAnimationFrame(id);removeEventListener('scroll',request);removeEventListener('resize',request)};
 },[]);
 return <section ref={hero} className="day-print" aria-label="KampusOne" data-night-surface="">
   <div aria-hidden="true" className="day-glint"/>
   <div className="print-wrap day-body">
    <div className="day-offer">
     <div className="day-from">KampusOne Standard <span>Proposed price</span></div>
     <div className="day-cost">₦500<small> / month</small></div>
     <div className="go-row"><Action href="/download" hint="Free for students">Get the app</Action><Action href="#pricing" secondary>Explore plans</Action></div>
    </div>
    <h1 className="slogan" aria-label="Already ready for school">
      <span aria-hidden="true"><span>Already ready</span><span>For school</span></span>
    </h1>
   </div>
 </section>;
}
