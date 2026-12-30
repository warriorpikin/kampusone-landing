const platforms=[
 ['X','https://x.com/kampusOne_',<path key="x" fillRule="evenodd" d="M2 2h6.1l5.2 7L19.4 2h2.3l-7.4 8.4L22.8 22h-6.1l-5.76-7.9L4 22H1.7l8.2-9.3zM5.3 3.7l12.3 16.6h1.9L7.18 3.7z"/>],
 ['Instagram','https://instagram.com/kampusone_',<g key="ig"><g fill="none" stroke="currentColor" strokeWidth="2.15"><rect x="2.6" y="2.6" width="18.8" height="18.8" rx="5.6"/><circle cx="12" cy="12" r="4.55"/></g><circle cx="17.65" cy="6.35" r="1.3"/></g>],
 ['TikTok','https://www.tiktok.com/@kampus.one',<path key="tt" d="M13 1.5h3.6a5.1 5.1 0 0 0 5 5.05v3.8c-1.6 0-3.73-.64-5-1.68v7.21a6.8 6.8 0 1 1-6.8-6.8c.34 0 .6.02 1 .08V13a3.03 3.03 0 1 0 2.2 2.9z"/>],
 ['LinkedIn','https://www.linkedin.com/company/kampus-one/',<path key="in" fillRule="evenodd" d="M4 2h16q2 0 2 2v16q0 2-2 2H4q-2 0-2-2V4q0-2 2-2ZM5 9.6v9.5h3.1V9.6Zm1.56-5.08a1.82 1.82 0 1 0 0 3.64 1.82 1.82 0 1 0 0-3.64ZM10 9.6v9.5h3.1v-5c0-2.87 3.2-2.87 3.2 0v5h3.15v-5.7c0-4.87-4.3-4.92-6.35-2.6V9.6Z"/>],
 ['Facebook','https://www.facebook.com/share/1FwEjpWoHu/',<path key="fb" d="M22.5 12a10.5 10.5 0 1 0-12.22 10.36V15H7.64v-3h2.64V9.7c0-3 1.73-4.62 4.4-4.62 1.16 0 2.38.23 2.38.23v2.65H15.7c-1.48 0-1.94.92-1.94 1.87V12h3.16l-.52 3h-2.64v7.36A10.5 10.5 0 0 0 22.5 12"/>],
 ['WhatsApp','https://wa.me/2348120611249',<g key="wa"><path fill="none" stroke="currentColor" strokeWidth="1.9" d="M3.8 17a9.55 9.55 0 1 1 3.51 3.46L2 22Z"/><path d="M8.2 6.9c-.4 0-1.6 1.09-1.6 2.68 0 2.41 3.77 7.33 8.2 7.61 1.04.07 2.35-.85 2.51-1.61.14-.76.16-1.09-.18-1.24l-2.35-1.14c-.41-.15-.57-.13-.79.2l-.97 1.12c-.46.44-3.13-1.63-3.68-3.04-.12-.4.48-.72.9-1.46.1-.2.14-.38.04-.63l-.93-2.23c-.14-.28-.52-.26-1.15-.26"/></g>]
] as const;
export function SocialLinks(){
 return <div className="end-social">{platforms.map(([name,href,mark])=>
   <a key={name} href={href} title={name} aria-label={name} target="_blank" rel="noopener noreferrer"><svg aria-hidden="true" viewBox="0 0 24 24" width="24" height="24">{mark}</svg></a>
 )}</div>;
}
