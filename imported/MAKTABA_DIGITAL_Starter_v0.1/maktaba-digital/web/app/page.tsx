import Image from 'next/image';
import Link from 'next/link';
import {T} from '@/components/Interface';
import WelcomeBackground from '@/components/WelcomeBackground';
import WelcomeShelf from '@/components/WelcomeShelf';
import {coverFor} from '@/lib/book-covers';
import {getAll,Book} from '@/lib/api';
import './welcome.css';
export default async function Home(){let books:Book[]=[];let unavailable=false;try{books=await getAll<Book>('/books/?collection=academic&sort=recent');books.sort((a,b)=>Number(!!coverFor(b))-Number(!!coverFor(a)));}catch{unavailable=true;}return <section className="welcome-entrance" aria-labelledby="welcome-title"><WelcomeBackground/><div className="welcome-content"><div className="welcome-panel"><Image className="welcome-logo" src="/branding/maktaba-logo.png" alt="Maktaba Digital" width={1254} height={1254} sizes="110px" priority/><p className="welcome-bismillah" lang="ar" dir="rtl">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</p><p className="welcome-eyebrow">MAKTABA DIGITAL</p><h1 id="welcome-title"><T text="Classical knowledge."/><br/><span><T text="An open door."/></span></h1><p className="welcome-description"><T text="Explore Islamic scholarship, discover the scholars, and read original kithabs in a space made for learning."/></p><div className="welcome-actions"><Link href="/home" className="welcome-explore"><T text="Explore Library"/><span aria-hidden="true">↗</span></Link><Link href="/help" className="welcome-secondary"><T text="Library guide"/></Link></div></div><WelcomeShelf books={books}/>{unavailable&&<p className="welcome-fallback" role="status"><T text="The catalogue is temporarily unavailable. Please try again."/></p>}</div></section>}
