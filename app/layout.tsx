import {site} from '@/lib/website';
import type {Metadata,Viewport} from 'next';
import Script from 'next/script';
import {AuthProvider} from '@/components/auth-provider';
import {SiteFrame} from '@/components/site-frame';
import './site.css';
import './globals.css';
import './site-additions.css';
import './print.css';
const description='Timetables, maps, shopping and Kira study support for Nigerian university students. Built at the University of Benin.';
export const metadata:Metadata={metadataBase:new URL(site),title:{default:'KampusOne | Already ready for school',template:'%s | KampusOne'},description,applicationName:'KampusOne',icons:{icon:'/favicon.svg'},alternates:{types:{'application/rss+xml':[{url:'/blog/feed.xml',title:'KampusOne blog'}]}},robots:{index:true,follow:true,googleBot:{index:true,follow:true,'max-image-preview':'large','max-snippet':-1,'max-video-preview':-1}},openGraph:{type:'website',siteName:'KampusOne',locale:'en_NG',images:[{url:'/kampusone-share.jpg',width:1200,height:630,alt:'KampusOne logo on a patterned terracotta gradient'}]},twitter:{card:'summary_large_image',site:'@kampusOne_'}};
export const viewport:Viewport={width:'device-width',initialScale:1,themeColor:'#29231F'};
export default function Layout({children}:{children:React.ReactNode}){return <html lang="en-NG"><head><link rel="preload" href="/type/lato-900.woff2" as="font" type="font/woff2" crossOrigin="anonymous"/><link rel="preload" href="/type/inter-400.woff2" as="font" type="font/woff2" crossOrigin="anonymous"/></head><body><AuthProvider><SiteFrame>{children}</SiteFrame></AuthProvider><Script id="sabilytics" src="https://www.sabilytics.com/script.js" data-site="jkcysu3svnt9" data-domain="kampusone.app" strategy="afterInteractive"/></body></html>;}
