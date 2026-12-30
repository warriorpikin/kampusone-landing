import {cache} from 'react';
export const site='https://www.kampusone.app';
export const apiOrigin=process.env.KAMPUSONE_API_ORIGIN??'https://platformp.divine-haze-54eb.workers.dev';
export type WebsiteConfig={waitlistEnabled:boolean;waitlistAcademicContextReady?:boolean;iosUrl:string;playStoreUrl:string;android:{version:string;sizeBytes:number;sha256:string;url:string}|null};
/** Newer fields are optional: an article written before they existed still opens. */
export type Article={id:string;slug:string;title:string;excerpt:string;body?:string;cover_url:string;cover_alt?:string;cover_urls?:string[];author_name:string;author_photo?:string|null;published_at:string;updated_at?:string;likes:number;category?:string;tags?:string[];has_video?:boolean;video_url?:string;reading_minutes?:number;seo_title?:string;seo_description?:string;hide_from_search?:boolean};
export async function publicData<T>(path:string,seconds=60){const r=await fetch(apiOrigin+'/v1/website'+path,{next:{revalidate:seconds},signal:AbortSignal.timeout(15000)});if(r.status===404)return null;if(!r.ok)throw new Error('KampusOne could not load this page. Please try again.');return await r.json() as T;}
/** The database writes "2026-11-28 09:44:50+00". Search engines ask for the standard form. */
const iso=(value:string)=>{const time=new Date(value);return Number.isNaN(time.getTime())?value:time.toISOString();};
const dated=(a:Article):Article=>({...a,published_at:iso(a.published_at),...(a.updated_at?{updated_at:iso(a.updated_at)}:{})});
export const articles=cache(async()=>((await publicData<{articles:Article[]}>('/articles'))?.articles??[]).map(dated));
export const article=cache(async(slug:string)=>{
 if(!/^[a-z0-9][a-z0-9-]{1,119}$/.test(slug))return null;
 const found=await publicData<{article:Article;related?:Article[]}>('/articles/'+slug);
 return found?{article:dated(found.article),related:found.related?.map(dated)}:null;
});
/** Structured data for search engines. A closing tag inside a title cannot end the script. */
export const ld=(value:object)=>JSON.stringify(value).replace(/</g,'\\u003c');
export const longDate=(value:string)=>new Date(value).toLocaleDateString('en-NG',{day:'numeric',month:'long',year:'numeric',timeZone:'Africa/Lagos'});
/** A story without a photo gets one of our own drawings, always the same one. */
export const coverOf=(a:Pick<Article,'cover_url'|'slug'>)=>a.cover_url||'/blog/cover/'+a.slug;
export const topicPath=(tag:string)=>'/blog/topic/'+encodeURIComponent(tag.trim().toLowerCase().replace(/ +/g,'-'));
export const sameTopic=(tag:string,slug:string)=>tag.trim().toLowerCase().replace(/ +/g,'-')===slug;
