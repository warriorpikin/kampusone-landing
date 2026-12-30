import Link from 'next/link';

export function Action({href,children,secondary=false,hint}:{href:string;children:React.ReactNode;secondary?:boolean;hint?:string}){
 const content=<span>{children}{hint?<small>{hint}</small>:null}</span>;
 const cls='go-link'+(secondary?' go-line':'');
 return href.startsWith('/')?<Link className={cls} href={href}>{content}</Link>:<a className={cls} href={href}>{content}</a>;
}
