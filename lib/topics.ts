import type {Article} from './website';
/** The subjects used most, so readers and search engines can move between related stories. */
export function topicsOf(list:Article[]){
 const count=new Map<string,{name:string;stories:number}>();
 for(const a of list)for(const name of new Set([a.category,...(a.tags??[])].map(t=>t?.trim()).filter((t):t is string=>Boolean(t)))){const key=name.toLowerCase(),known=count.get(key);count.set(key,{name:known?.name??name,stories:(known?.stories??0)+1});}
 return [...count.values()].sort((a,b)=>b.stories-a.stories).map(t=>t.name.charAt(0).toUpperCase()+t.name.slice(1));
}
