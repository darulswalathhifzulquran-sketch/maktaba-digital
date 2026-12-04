import type { Metadata } from 'next';
import Link from 'next/link';
import './globals.css';
import { API } from '@/lib/api';
export const metadata: Metadata = {title:'Maktaba Digital — المكتبة الرقمية',description:'Arabic-first Islamic digital library with verified references'};
export default function RootLayout({children}:{children:React.ReactNode}){
return <html lang="en"><body><header className="top"><Link href="/" className="brand"><span className="brand-mark">۞</span><span>MAKTABA <b>DIGITAL</b><small>المكتبة الإسلامية الرقمية</small></span></Link><nav><Link href="/">Home</Link><Link href="/library">Library</Link><Link href="/reading-rooms">Reading rooms</Link><Link href="/search">Search</Link><a href={`${new URL(API).origin}/admin/`} target="_blank" rel="noreferrer">Admin</a></nav></header><main>{children}</main><footer>MAKTABA DIGITAL • Arabic-first library • Respect original editions and publishing rights</footer></body></html>;
}
