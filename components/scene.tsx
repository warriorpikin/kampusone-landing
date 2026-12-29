import type {CSSProperties,ReactNode} from 'react';
import './scene.css';

/** The hour of the page: two sky colours and where the sun stands. */
const hours={dawn:['#F7B98B','#FDE8D2',74,62],morning:['#F9CFA4','#FFF0DC',80,44],day:['#A9D6E2','#F3F3E6',72,26],noon:['#8CCADD','#EAF4EE',58,12],gold:['#F0B062','#FCE7C0',78,38]} as const;
/** Which part of the campus the page stands in front of, and where its middle is in that drawing. */
const places={hostel:['gate',.13],gate:['gate',.465],theatre:['theatre',.5],shops:['shops',.5],library:['library',.5],centre:['centre',.515]} as const;

/** The top of a page: its own hour and its own corner of the campus. The layers move at different speeds while you scroll, without any script. */
export function Scene({place,hour,children,beside,crossing}:{place:keyof typeof places;hour:keyof typeof hours;children:ReactNode;beside?:ReactNode;crossing?:ReactNode}){
 const [sky,low,left,top]=hours[hour],[file,middle]=places[place];
 return <section className={beside?'s-open s-open-beside':'s-open'} style={{'--sky':sky,'--low':low,'--sun-x':left+'%','--sun-y':top+'%','--middle':middle} as CSSProperties}>
  <div className="s-back" aria-hidden="true"><i className="s-sun"/>
   <svg className="s-clouds" viewBox="0 0 1600 220"><g fill="#fff"><path d="M120 150q-44 0-44-30t40-30q8-42 54-42 40 0 52 34 48-8 56 30 4 38-44 38Z" opacity=".75"/><path d="M760 96q-34 0-34-23t31-23q6-32 42-32 31 0 40 26 37-6 43 23 3 29-34 29Z" opacity=".6"/><path d="M1240 176q-48 0-48-32t43-32q9-46 59-46 44 0 57 37 52-9 61 32 4 41-48 41Z" opacity=".7"/></g></svg>
   <img className="s-far" src="/scenes/far.svg" alt="" width="2700" height="480"/><img className="s-mid" src={`/scenes/${file}.svg`} alt="" width="2600" height="480"/></div>
  <div className="k-wrap s-words">{children}</div>
  {beside?<div className="s-beside">{beside}</div>:null}
  <div className="s-front" aria-hidden="true">{crossing?<div className="s-cross">{crossing}</div>:null}<img className="s-near" src="/scenes/near.svg" alt="" width="3300" height="200"/></div>
 </section>;
}
