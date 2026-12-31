import Connectivity from '@/components/Connectivity';
import SiteFooter from '@/components/SiteFooter';
import SiteNavigation from '@/components/SiteNavigation';
import PageBack from '@/components/PageBack';
import {InterfaceProvider,InterfaceControls} from "@/components/Interface";
import type { Metadata, Viewport } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import './globals.css';
import './premium-surfaces.css';
import './editorial.css';
import './reading-experience.css';
import './midnight-heritage.css';
import './catalogue-heritage.css';
import './responsive-refinements.css';
import './catalogue-boxes.css';
import { API } from '@/lib/api';

export const viewport: Viewport = {width:'device-width',initialScale:1,viewportFit:'cover',themeColor:[{media:'(prefers-color-scheme: light)',color:'#FFFEFF'},{media:'(prefers-color-scheme: dark)',color:'#000C26'}]};

export const metadata: Metadata = {
  title:'Maktaba Digital — المكتبة الرقمية',
  description:'Arabic-first Islamic digital library with verified references',
  manifest:'/manifest.webmanifest',
  icons:{icon:[{url:'/branding/icon-32.png',sizes:'32x32',type:'image/png'},{url:'/branding/icon-192.png',sizes:'192x192',type:'image/png'}],apple:[{url:'/branding/icon-180.png',sizes:'180x180',type:'image/png'}]},
  openGraph:{images:[{url:'https://maktaba-digital.onrender.com/branding/maktaba-logo.png',width:1254,height:1254,alt:'Maktaba Digital — المكتبة الإسلامية الرقمية'}]}
};

export default function RootLayout({children}:{children:React.ReactNode}){
  return <html lang="en" suppressHydrationWarning><head><script dangerouslySetInnerHTML={{__html:`try{var t=localStorage.getItem("maktaba-theme");document.documentElement.dataset.theme=t==="dark"?"dark":"light";var l=localStorage.getItem("maktaba-language");if(["en","ar","es","fr","ur"].includes(l)){document.documentElement.lang=l;document.documentElement.dir=["ar","ur"].includes(l)?"rtl":"ltr";}}catch{}`}}/></head><body><InterfaceProvider>
    <a className="skip-link" href="#main-content">Skip to content</a><header className="top">
      <Link href="/" className="brand"><Image className="brand-image" src="/branding/maktaba-logo.png" alt="Maktaba Digital — المكتبة الإسلامية الرقمية" width={1254} height={1254} sizes="(max-width: 700px) 76px, 92px" priority/><span className="brand-copy"><b>MAKTABA</b><small>DIGITAL LIBRARY</small></span></Link>
<SiteNavigation adminUrl={`${new URL(API).origin}/admin/`}/>
      <InterfaceControls/>
    </header>
    <main id="main-content"><PageBack/>{children}</main>
<SiteFooter/><Connectivity/>
  </InterfaceProvider></body></html>
}

