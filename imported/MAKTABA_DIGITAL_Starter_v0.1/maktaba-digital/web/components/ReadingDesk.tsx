"use client";
import {T,useUI} from '@/components/Interface';
import {useEffect,useState} from 'react';
import Link from 'next/link';
import MotionShelf from './MotionShelf';
import KithabCover from './KithabCover';
import type {Book} from '@/lib/api';
import {readingEntries,ReadingEntry,hideReading} from '@/lib/reading';
export default function ReadingDesk({shelf=false,kithabs=[]}:{shelf?:boolean;kithabs?:Book[]}){
 const [entries,setEntries]=useState<ReadingEntry[]>([]);const {t}=useUI();
 useEffect(()=>{setEntries(Object.values(readingEntries()).filter(e=>!e.hidden).sort((a,b)=>b.updated-a.updated));},[]);
 const remove=(volume:string)=>{hideReading(volume);setEntries(e=>e.filter(x=>x.volume!==volume));};
 const cards=entries.map(e=>{const book=kithabs.find(b=>b.title_ar===e.title);const progress=Math.max(0,Math.min(100,e.total?e.page/e.total*100:0));return <article className={`desk-card${shelf?' reading-shelf-card':''}`} key={e.volume}><button className="dismiss-kithab" onClick={()=>remove(e.volume)} aria-label={`Remove ${e.title} from Continue Reading`}><T text="Remove ×"/></button><Link href={`/reader?volume=${e.volume}&title=${encodeURIComponent(e.title)}`}>{shelf&&<KithabCover book={book||{slug:'',title_ar:e.title}} className="reading-cover"><div className="reading-binding"><span aria-hidden="true">❖</span><span lang="ar" dir="rtl">{e.title}</span></div></KithabCover>}<div className="desk-copy"><span className="tag"><T text="Continue reading →"/></span><h3 className="arabic">{e.title}</h3><p><T text="Page"/> {e.page} <T text="of"/> {e.total} · {e.bookmarks.length} <T text="bookmarks"/></p><div className="desk-progress" role="progressbar" aria-label={e.title} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress)}><span style={{width:`${progress}%`}}/></div></div></Link></article>;});
 return <section className="shell section reading-desk"><div className="heading"><div><p className="room-eyebrow"><T text="YOUR PERSONAL SPACE"/></p><h2><T text="Continue your reading"/></h2></div><span className="muted"><T text="Saved on this device"/></span></div>{entries.length?shelf?<MotionShelf label={t('Continue reading shelf')} itemCount={entries.length} className="desk-grid reading-carousel">{cards}</MotionShelf>:<div className="desk-grid">{cards}</div>:<div className="desk-empty"><h3><T text="Your next chapter starts here."/></h3><p><T text="Open any PDF to keep your place, bookmark pages and write private notes."/></p><Link href="/library" className="btn"><T text="Choose a kithab →"/></Link></div>}</section>;
}
