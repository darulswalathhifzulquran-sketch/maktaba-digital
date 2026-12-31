"use client";
import {T,useUI} from '@/components/Interface';
import {useEffect,useState} from 'react';
import Link from 'next/link';
import MotionShelf from './MotionShelf';
import KithabCover from './KithabCover';
import type {Book} from '@/lib/api';
import {readingEntries,ReadingEntry,hideReading} from '@/lib/reading';
export default function ReadingDesk({shelf=false,bare=false,hideWhenEmpty=false,kithabs=[]}:{shelf?:boolean;bare?:boolean;hideWhenEmpty?:boolean;kithabs?:Book[]}){
 const [entries,setEntries]=useState<ReadingEntry[]>([]);const [resolvedBooks,setResolvedBooks]=useState<Book[]>([]);const {t}=useUI();
 useEffect(()=>{setEntries(Object.values(readingEntries()).filter(e=>!e.hidden).sort((a,b)=>b.updated-a.updated));},[]);
 useEffect(()=>{if(!bare)return;const controller=new AbortController();const titles=[...new Set(entries.filter(e=>!kithabs.some(b=>b.title_ar===e.title)).map(e=>e.title))].slice(0,8);if(!titles.length)return;void Promise.allSettled(titles.map(async title=>{const response=await fetch('/api/catalogue-search?kind=books&q='+encodeURIComponent(title.slice(0,250)),{signal:controller.signal});if(!response.ok)return null;const data=await response.json();return Array.isArray(data.results)?data.results.find((b:Book)=>b.title_ar===title)||null:null;})).then(results=>{if(controller.signal.aborted)return;setResolvedBooks(results.flatMap(r=>r.status==='fulfilled'&&r.value?[r.value]:[]));});return()=>controller.abort();},[bare,entries,kithabs]);
 const coverBooks=[...kithabs,...resolvedBooks];
 const remove=(volume:string)=>{hideReading(volume);setEntries(e=>e.filter(x=>x.volume!==volume));};
 // Records are keyed by volume, so editions/volumes remain separate. The home shelf
 // intentionally renders one copy per record; it never changes the stored history.
 const uniqueEntries=[...new Map(entries.map(e=>[e.volume,e])).values()];
 const bareCover=(e:ReadingEntry)=>{const book=coverBooks.find(b=>b.title_ar===e.title);const progress=Math.max(0,Math.min(100,e.total?e.page/e.total*100:0));return <article className="reading-strip-item" key={e.volume}>
  <Link className="reading-strip-link" href={`/reader?volume=${e.volume}&title=${encodeURIComponent(e.title)}&page=${e.page}`}>
   <KithabCover book={book||{slug:'',title_ar:e.title}} className="strip-cover"><div className="home-cover-fallback"><span lang="ar" dir="rtl">{e.title}</span></div></KithabCover>
   <h3 lang="ar" dir="rtl" title={e.title}>{e.title}</h3>{book&&<p className="strip-author" lang="ar" dir="rtl" title={book.author.name_ar}>{book.author.name_ar}</p>}
   <p className="reading-strip-position"><T text="Page"/> {e.page}{e.total>0&&<> <T text="of"/> {e.total}</>}</p>
   {e.total>0&&<div className="desk-progress" role="progressbar" aria-label={e.title} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress)}><span style={{width:`${progress}%`}}/></div>}
   <span className="home-reading-action"><T text="Continue reading →"/></span>
  </Link>
  <button className="strip-dismiss" onClick={()=>remove(e.volume)} aria-label={`${t('Remove from Continue Reading')}: ${e.title}`} title={t('Remove from Continue Reading')}>×</button>
 </article>;};
 if(bare&&hideWhenEmpty&&!uniqueEntries.length)return null;
 if(bare)return <section className="home-container reading-cover-strip" aria-labelledby="continue-reading-title"><div className="home-section-heading"><h2 id="continue-reading-title"><T text="Continue reading"/></h2><span className="home-reading-storage"><T text="Saved on this device"/></span></div>{uniqueEntries.length?<div className="home-reading-scroll" role="region" tabIndex={0} aria-label={t('Continue reading shelf')}>{uniqueEntries.map(bareCover)}</div>:<p className="strip-empty"><T text="Your next chapter starts here."/> <Link href="/library"><T text="Choose a kithab →"/></Link></p>}</section>;
 const cards=entries.map(e=>{const book=coverBooks.find(b=>b.title_ar===e.title);const progress=Math.max(0,Math.min(100,e.total?e.page/e.total*100:0));return <article className={`desk-card${shelf?' reading-shelf-card':''}`} key={e.volume}><button className="dismiss-kithab" onClick={()=>remove(e.volume)} aria-label={`Remove ${e.title} from Continue Reading`}><T text="Remove ×"/></button><Link href={`/reader?volume=${e.volume}&title=${encodeURIComponent(e.title)}`}>{shelf&&<KithabCover book={book||{slug:'',title_ar:e.title}} className="reading-cover"><div className="reading-binding"><span aria-hidden="true">❖</span><span lang="ar" dir="rtl">{e.title}</span></div></KithabCover>}<div className="desk-copy"><span className="tag"><T text="Continue reading →"/></span><h3 className="arabic">{e.title}</h3><p><T text="Page"/> {e.page} <T text="of"/> {e.total} · {e.bookmarks.length} <T text="bookmarks"/></p><div className="desk-progress" role="progressbar" aria-label={e.title} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress)}><span style={{width:`${progress}%`}}/></div></div></Link></article>;});
 return <section className="shell section reading-desk"><div className="heading"><div><p className="room-eyebrow"><T text="YOUR PERSONAL SPACE"/></p><h2><T text="Continue your reading"/></h2></div><span className="muted"><T text="Saved on this device"/></span></div>{entries.length?shelf?<MotionShelf label={t('Continue reading shelf')} itemCount={entries.length} className="desk-grid reading-carousel">{cards}</MotionShelf>:<div className="desk-grid">{cards}</div>:<div className="desk-empty"><h3><T text="Your next chapter starts here."/></h3><p><T text="Open any PDF to keep your place, bookmark pages and write private notes."/></p><Link href="/library" className="btn"><T text="Choose a kithab →"/></Link></div>}</section>;
}

