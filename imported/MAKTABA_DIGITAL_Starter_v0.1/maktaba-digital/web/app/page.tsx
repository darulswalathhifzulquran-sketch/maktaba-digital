import type {Metadata} from 'next';
import Image from 'next/image';
import Link from 'next/link';
import {ArrowUpRight,ArrowRight} from 'lucide-react';
import {T} from '@/components/Interface';
import WelcomeBackground from '@/components/WelcomeBackground';
import WelcomeShelf from '@/components/WelcomeShelf';
import {coverFor} from '@/lib/book-covers';
import {getAll,Book} from '@/lib/api';
import './welcome.css';

export const metadata:Metadata={title:'Maktaba Digital — Preserving Heritage. Inspiring Generations.',description:'A digital gateway to the enduring legacy of Islamic scholarship. Discover classical texts and distinguished scholars in Maktaba Digital.'};
export default async function Home(){
 let books:Book[]=[];let unavailable=false;
 try{books=await getAll<Book>('/books/?collection=academic&sort=recent');books.sort((a,b)=>Number(!!coverFor(b))-Number(!!coverFor(a)));}catch{unavailable=true;}
 return <><link rel="preload" as="image" href="/branding/jamia-welcome.jpg"/>
  <section className="welcome-entrance welcome-heritage" aria-labelledby="welcome-title">
   <WelcomeBackground/>
   <div className="welcome-content">
    <div className="welcome-panel">
     <div className="welcome-identity">
      <Image className="welcome-logo" src="/branding/maktaba-logo.png" alt="Maktaba Digital" width={1254} height={1254} sizes="(max-width:600px) 56px, 64px" priority/>
      <div><p className="welcome-bismillah" lang="ar" dir="rtl">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</p><p className="welcome-eyebrow">MAKTABA DIGITAL</p></div>
     </div>
     <h1 id="welcome-title"><span><T text="Preserving Heritage."/></span>{' '}<em><T text="Inspiring Generations."/></em></h1>
     <p className="welcome-description"><T text="A digital gateway to the enduring legacy of Islamic scholarship. Discover classical texts, explore the works of distinguished scholars, and continue the timeless pursuit of knowledge."/></p>
     <div className="welcome-actions"><Link href="/home" className="welcome-explore"><T text="Enter the Library"/><ArrowUpRight size={18} aria-hidden="true"/></Link><Link href="/help" className="welcome-secondary"><T text="Library Guide"/><ArrowRight size={16} aria-hidden="true"/></Link></div>
    </div>
    <WelcomeShelf books={books}/>
    {unavailable&&<p className="welcome-fallback" role="status"><T text="The catalogue is temporarily unavailable. Please try again."/></p>}
   </div>
  </section>
 </>;
}
