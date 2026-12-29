import type {MetadataRoute} from 'next';
export default function robots():MetadataRoute.Robots{return {rules:{userAgent:'*',allow:'/',disallow:['/account','/api/','/signin','/signup','/agents/dashboard','/agents/payouts']},sitemap:'https://kampusone.app/sitemap.xml',host:'https://kampusone.app'};}
