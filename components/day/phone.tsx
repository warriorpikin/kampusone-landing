import type {ReactNode} from 'react';
import './phone.css';
/** The drawn phone, for any page. It is a picture, so readers of the page hear the words beside it instead. */
export function Phone({children,time='9:41',dark=false}:{children:ReactNode;time?:string;dark?:boolean|undefined}){
 return <div className="phone" aria-hidden="true" data-dark={dark?'':undefined}><div className="p-body"><div className="p-bar"><span className="p-time">{time}</span><i/><span className="p-signal"><b/><b/><b/></span></div><div className="p-screen" data-on="">{children}</div></div></div>;
}
