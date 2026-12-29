import Link from 'next/link';
import './scene.css';
const groups=[['KampusOne',[['About','/about'],['Team','/team'],['Blog','/blog'],['Contact','/contact']]],['Use it',[['Get the app','/download'],['Open in browser','https://mobile.kampusone.app'],['Create an account','/signup'],['Sell or teach on campus','/agents']]],['Help',[['Guides','/documentation'],['Delete my account','/account-deletion'],['Privacy','/privacy'],['Terms','/terms']]]] as const;
const social=[['X','https://x.com/kampusOne_'],['Instagram','https://instagram.com/kampusone_'],['TikTok','https://www.tiktok.com/@kampus.one'],['LinkedIn','https://www.linkedin.com/company/kampus-one/'],['Facebook','https://www.facebook.com/share/1FwEjpWoHu/'],['WhatsApp','https://wa.me/2348120611249']] as const;
export function Footer(){return <><div className="k-dusk" aria-hidden="true"><img src="/scenes/night.svg" alt="" width="2600" height="480" loading="lazy" decoding="async"/></div><footer className="k-footer"><div className="k-wrap">
 <div className="k-footer-brand"><img src="/brand/logo-light.svg" alt="KampusOne" width="190" height="46" loading="lazy"/><a href="mailto:support@kampusone.app">support@kampusone.app</a></div>
 <div className="k-footer-links">{groups.map(([title,links])=><nav key={title} aria-label={title}><h2>{title}</h2>{links.map(([name,href])=>href.startsWith('/')?<Link key={href} href={href}>{name}</Link>:<a key={href} href={href}>{name}</a>)}</nav>)}</div>
 <div className="k-footer-end"><span>© {new Date().getFullYear()} KampusOne</span><span>{social.map(([name,href])=><a key={href} href={href} target="_blank" rel="noopener">{name}</a>)}</span></div>
</div></footer></>;}
