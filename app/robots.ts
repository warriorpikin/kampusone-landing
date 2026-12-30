import {site} from '@/lib/website';
import type {MetadataRoute} from 'next';
export default function robots():MetadataRoute.Robots{return {rules:{userAgent:'*',allow:['/','/api/v1/website/team/photo/'],disallow:['/account$','/auth-callback','/api/','/signin','/signup','/agents/dashboard','/agents/payouts']},sitemap:site+'/sitemap.xml',host:site};}
