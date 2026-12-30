import Link from 'next/link';

export function Arrow({back=false}:{back?:boolean}){
 return <svg aria-hidden="true" width="23" height="23" viewBox="0 0 24 24" fill="none" style={back?{transform:'rotate(180deg)'}:undefined}><path d="M4 12H20M13 5L20 12L13 19" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"/></svg>;
}

export function Action({href,children,secondary=false,hint}:{href:string;children:React.ReactNode;secondary?:boolean;hint?:string}){
 const content=<><span><Arrow/></span><span>{children}{hint?<small>{hint}</small>:null}</span></>;
 const cls='go-link'+(secondary?' go-line':'');
 return href.startsWith('/')?<Link className={cls} href={href}>{content}</Link>:<a className={cls} href={href}>{content}</a>;
}
