"use client";
import {Header} from './header';
import {Footer} from './footer';
import {Visit} from './visit';
import {usePath} from './use-path';
import {KiraHelp} from './kira-help';
export function SiteFrame({children}:{children:React.ReactNode}){
 const path=usePath();
 const overlap=['/','/about','/download','/contact'].includes(path);
 const own=overlap||['/blog','/team','/pricing','/faq'].includes(path)||path.startsWith('/blog/')||path.startsWith('/docs');
 return <div className={overlap?'over-print':'under-print'}><a className="skip-link" href="#main-content">Skip to content</a><Header/><main id="main-content" className={own?undefined:'feature-page'}>{children}</main><Footer/><KiraHelp/><Visit/></div>;
}
