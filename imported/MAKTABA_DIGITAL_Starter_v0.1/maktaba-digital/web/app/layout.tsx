import PageBack from '@/components/PageBack';
import {T,InterfaceProvider,InterfaceControls} from "@/components/Interface";
import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import './globals.css';
import './premium-surfaces.css';
import { API } from '@/lib/api';

export const metadata: Metadata = {
  title:'Maktaba Digital — المكتبة الرقمية',
  description:'Arabic-first Islamic digital library with verified references',
  manifest:'/manifest.webmanifest',
  icons:{icon:[{url:'/branding/icon-32.png',sizes:'32x32',type:'image/png'},{url:'/branding/icon-192.png',sizes:'192x192',type:'image/png'}],apple:[{url:'/branding/icon-180.png',sizes:'180x180',type:'image/png'}]},
  openGraph:{images:[{url:'https://maktaba-digital.onrender.com/branding/maktaba-logo.png',width:1254,height:1254,alt:'Maktaba Digital — المكتبة الإسلامية الرقمية'}]}
};

export default function RootLayout({children}:{children:React.ReactNode}){
  return <html lang="en" suppressHydrationWarning><body><InterfaceProvider>
    <header className="top">
      <Link href="/" className="brand" aria-label="Maktaba Digital home"><Image className="brand-image" src="/branding/maktaba-logo.png" alt="Maktaba Digital — المكتبة الإسلامية الرقمية" width={1254} height={1254} sizes="(max-width: 700px) 76px, 92px" priority/><span className="brand-copy"><b>MAKTABA</b><small>DIGITAL LIBRARY</small></span></Link>
      <nav aria-label="Primary navigation"><Link href="/home"><T text="Home"/></Link><Link href="/library"><T text="Library"/></Link><Link href="/reading-rooms"><T text="Reading rooms"/></Link><Link href="/my-library"><T text="My library"/></Link><Link href="/authors"><T text="Authors"/></Link><Link href="/search"><T text="Search"/></Link><a href={`${new URL(API).origin}/admin/`} target="_blank" rel="noreferrer"><T text="Admin"/></a></nav>
      <InterfaceControls/>
    </header>
    <main><PageBack/>{children}</main>
    <footer><div className="shell footer-inner"><div><span className="footer-mark">مكتبة</span><p>MAKTABA DIGITAL</p><small>Arabic-first library for enduring scholarship.</small></div><div className="footer-links"><Link href="/help"><T text="Library guide"/></Link><Link href="/enquiries"><T text="Enquiries & corrections"/></Link></div><div className="footer-note">Respect original editions<br/>and publishing rights.</div></div></footer>
  </InterfaceProvider></body></html>
}
