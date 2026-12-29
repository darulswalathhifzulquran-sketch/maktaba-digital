"use client";
import Link from 'next/link';
import {usePathname} from 'next/navigation';
import {T} from './Interface';
import './page-back.css';
export default function PageBack(){const path=usePathname();if(path==='/'||path==='/home'||path.startsWith('/subjects/')||/^\/(regions|years|empires)\//.test(path)||path.startsWith('/library')||path.startsWith('/authors/')||path.startsWith('/read/')||path==='/reader'||path==='/pdf-reader')return null;return <nav className="shell page-back-nav" aria-label="Back navigation"><Link className="back-link" href="/home"><span aria-hidden="true">←</span><T text="Back"/> · <T text="Home"/></Link></nav>;}
