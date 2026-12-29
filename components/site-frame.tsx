"use client";
import {usePathname} from 'next/navigation';
import {Header} from './header';
import {Footer} from './footer';
import {Visit} from './visit';
import {hasSky} from '@/lib/skies';
/** The public pages carry their own layout. Account, help and agent pages use the shared form styles. */
const own=(path:string)=>hasSky(path)||path.startsWith('/blog');
export function SiteFrame({children}:{children:React.ReactNode}){
 const path=usePathname();
 return <div className={[path==='/'?'is-home':'',hasSky(path)?'is-over':''].filter(Boolean).join(' ')||undefined}><a className="skip-link" href="#main-content">Skip to content</a><Header/><main id="main-content" className={own(path)?undefined:'feature-page'}>{children}</main><Footer/><Visit/></div>;
}
