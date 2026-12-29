"use client";
import {useEffect,useRef} from 'react';
import {Header} from './header';
import {Footer} from './footer';
import {Visit} from './visit';
import {usePath} from './use-path';
import {hasSky} from '@/lib/skies';
/** The public pages carry their own layout. Account, help and agent pages use the shared form styles. */
const own=(path:string)=>hasSky(path)||path.startsWith('/blog');
export function SiteFrame({children}:{children:React.ReactNode}){
 const path=usePath(),frame=useRef<HTMLDivElement>(null),look=[path==='/'?'is-home':'',hasSky(path)?'is-over':''].filter(Boolean).join(' '),plain=own(path)?'':'feature-page';
 // React leaves a class alone that the server got wrong. Then the page would keep the clothes of another one, so it is set here again.
 useEffect(()=>{const page=frame.current?.querySelector('main');if(frame.current)frame.current.className=look;if(page)page.className=plain;},[look,plain]);
 return <div ref={frame} className={look||undefined}><a className="skip-link" href="#main-content">Skip to content</a><Header/><main id="main-content" className={plain||undefined}>{children}</main><Footer/><Visit/></div>;
}
