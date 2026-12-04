import {T} from "@/components/Interface";
import {InterfaceProvider,InterfaceControls} from "@/components/Interface";
import type { Metadata } from 'next';
import Link from 'next/link';
import './globals.css';
import { API } from '@/lib/api';
export const metadata: Metadata = {title:'Maktaba Digital — المكتبة الرقمية',description:'Arabic-first Islamic digital library with verified references'};
export default function RootLayout({children}:{children:React.ReactNode}){
return <html lang="en" suppressHydrationWarning><body><InterfaceProvider><header className="top"><Link href="/" className="brand"><span className="brand-mark">۞</span><span>MAKTABA <b>DIGITAL</b><small>المكتبة الإسلامية الرقمية</small></span></Link><nav><Link href="/"><T text="Home"/></Link><Link href="/library"><T text="Library"/></Link><Link href="/reading-rooms"><T text="Reading rooms"/></Link><Link href="/my-library"><T text="My library"/></Link><Link href="/authors"><T text="Authors"/></Link><Link href="/search"><T text="Search"/></Link><a href={`${new URL(API).origin}/admin/`} target="_blank" rel="noreferrer"><T text="Admin"/></a></nav><InterfaceControls/></header><main>{children}</main><footer>MAKTABA DIGITAL • Arabic-first library • Respect original editions and publishing rights<nav className="footer-links"><Link href="/help"><T text="Library guide"/></Link><Link href="/enquiries"><T text="Enquiries & corrections"/></Link></nav></footer></InterfaceProvider></body></html>;
}
