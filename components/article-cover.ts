import {shareCard} from '@/lib/brand';
import {coverOf,site,type Article} from '@/lib/website';

// Original artwork for the launch essays whose covers were missing. A new
// cover uploaded through the dashboard always takes priority.
const art:Record<string,{src:string;alt:string}>={
 'the-university-was-changing':{
  src:'/campus/gate.webp',
  alt:'Two students with books and a phone walking past the lecture halls',
 },
 'campus-life-should-feel-connected':{
  src:'/campus/walkway.webp',
  alt:'A palm lined walkway through campus',
 },
 'why-i-started-building-kampusone-at-18':{
  src:'/assets/images/team/gideon-kampusone-team-1200.webp',
  alt:'Gideon Igiehon Aisosa, founder of KampusOne',
 },
};
export function storyCover(a:Article){
 const supplied=a.cover_url||a.cover_urls?.[0];
 const legacy=a.slug==='why-i-started-building-kampusone-at-18'&&supplied?.startsWith('https://encrypted-tbn0.gstatic.com/images?');
 if(supplied&&!legacy)return {src:supplied,alt:a.cover_alt||a.title};
 if(Object.hasOwn(art,a.slug))return art[a.slug];
 return {src:coverOf(a),alt:''};
}

export function sharePhoto(a:Article){
 const cover=storyCover(a);
 if(cover.src.startsWith('/blog/cover/'))return {url:site+shareCard.url,width:1200,height:630,alt:'KampusOne'};
 return {url:cover.src.startsWith('/')?site+cover.src:cover.src,alt:cover.alt};
}
