import type {NextConfig} from 'next';
const config:NextConfig={
 poweredByHeader:false,reactStrictMode:true,
 async rewrites(){return [{source:'/api/:path*',destination:(process.env.KAMPUSONE_API_ORIGIN??'https://platformp.divine-haze-54eb.workers.dev')+'/:path*'}];},
 async redirects(){return [{source:'/feed',destination:'/blog/feed.xml',permanent:true},{source:'/rss.xml',destination:'/blog/feed.xml',permanent:true}];},
 async headers(){return [
  {source:'/:path*',headers:[{key:'X-Content-Type-Options',value:'nosniff'},{key:'X-Frame-Options',value:'DENY'},{key:'Referrer-Policy',value:'strict-origin-when-cross-origin'},{key:'Strict-Transport-Security',value:'max-age=63072000'},{key:'Content-Security-Policy',value:"object-src 'none'; base-uri 'self'; frame-ancestors 'none'"}]},
  {source:'/type/:path*',headers:[{key:'Cache-Control',value:'public, max-age=31536000, immutable'}]},
  {source:'/:folder(brand|assets|scenes)/:path*',headers:[{key:'Cache-Control',value:'public, max-age=604800, stale-while-revalidate=2592000'}]},
 ];},
};
export default config;
