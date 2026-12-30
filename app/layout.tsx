import {brandTitle,brandDescription as description,shareCard} from '@/lib/brand';
import {site} from '@/lib/website';
import type {Metadata,Viewport} from 'next';
import Script from 'next/script';
import {AuthProvider} from '@/components/auth-provider';
import {SiteFrame} from '@/components/site-frame';
import './site.css';
import './globals.css';
import './site-additions.css';
import './print.css';
export const metadata:Metadata={metadataBase:new URL(site),title:{default:brandTitle,template:'%s | KampusOne'},description,applicationName:'KampusOne',icons:{icon:'/favicon.svg'},alternates:{types:{'application/rss+xml':[{url:'/blog/feed.xml',title:'KampusOne blog'}]}},robots:{index:true,follow:true,googleBot:{index:true,follow:true,'max-image-preview':'large','max-snippet':-1,'max-video-preview':-1}},openGraph:{type:'website',siteName:'KampusOne',images:[shareCard]},twitter:{card:'summary_large_image',site:'@kampusOne_'}};
export const viewport:Viewport={width:'device-width',initialScale:1,themeColor:'#29231F'};
export default function Layout({children}:{children:React.ReactNode}){return <html lang="en"><head><link rel="preload" href="/assets/fonts/caveat-600.ttf" as="font" type="font/ttf" crossOrigin="anonymous"/><link rel="preload" href="/type/lato-900.woff2" as="font" type="font/woff2" crossOrigin="anonymous"/><link rel="preload" href="/type/inter-400.woff2" as="font" type="font/woff2" crossOrigin="anonymous"/></head><body><AuthProvider><SiteFrame>{children}</SiteFrame></AuthProvider><Script id="sabilytics" src="https://www.sabilytics.com/script.js" data-site="jkcysu3svnt9" data-domain="kampusone.app" strategy="afterInteractive"/></body></html>;}
