import {cache} from 'react';
export const site='https://kampusone.app';
export const apiOrigin=process.env.KAMPUSONE_API_ORIGIN??'https://platformp.divine-haze-54eb.workers.dev';
export type WebsiteConfig={waitlistEnabled:boolean;waitlistAcademicContextReady?:boolean;iosUrl:string;playStoreUrl:string;android:{version:string;sizeBytes:number;sha256:string;url:string}|null};
/** Newer fields are optional: an article written before they existed still opens. */
export type Article={id:string;slug:string;title:string;excerpt:string;body?:string;cover_url:string;cover_alt?:string;cover_urls?:string[];author_name:string;published_at:string;updated_at?:string;likes:number;category?:string;tags?:string[];has_video?:boolean;video_url?:string;reading_minutes?:number;seo_title?:string;seo_description?:string;hide_from_search?:boolean};
export async function publicData<T>(path:string,seconds=60){const r=await fetch(apiOrigin+'/v1/website'+path,{next:{revalidate:seconds},signal:AbortSignal.timeout(15000)});if(r.status===404)return null;if(!r.ok)throw new Error('KampusOne could not load this page. Please try again.');return await r.json() as T;}
export const articles=cache(async()=>(await publicData<{articles:Article[]}>('/articles'))?.articles??[]);
export const article=cache(async(slug:string)=>/^[a-z0-9][a-z0-9-]{1,119}$/.test(slug)?await publicData<{article:Article;related?:Article[]}>('/articles/'+slug):null);
/** Structured data for search engines. A closing tag inside a title cannot end the script. */
export const ld=(value:object)=>JSON.stringify(value).replace(/</g,'\\u003c');
export const longDate=(value:string)=>new Date(value).toLocaleDateString('en-NG',{day:'numeric',month:'long',year:'numeric',timeZone:'Africa/Lagos'});
export const topicPath=(tag:string)=>'/blog/topic/'+encodeURIComponent(tag.trim().toLowerCase().replace(/ +/g,'-'));
export const sameTopic=(tag:string,slug:string)=>tag.trim().toLowerCase().replace(/ +/g,'-')===slug;
