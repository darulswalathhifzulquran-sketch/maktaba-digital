"use client";
import {useEffect,useId,useRef,useState} from 'react';
import Link from 'next/link';
import {ChevronLeft,ChevronRight,Pause,Play} from 'lucide-react';
import KithabCover from './KithabCover';
import {Book} from '@/lib/api';
import {T,useUI} from './Interface';
type CoveredBook=Book&{cover_url?:string};
export default function WelcomeShelf({books}:{books:CoveredBook[]}){
 const shelf=useRef<HTMLDivElement>(null),gridId=useId();const [hovered,setHovered]=useState(false),[focused,setFocused]=useState(false),[touching,setTouching]=useState(false),[paused,setPaused]=useState(false),[reduced,setReduced]=useState(false);const {t}=useUI();
 useEffect(()=>{const motion=window.matchMedia('(prefers-reduced-motion: reduce)'),update=()=>setReduced(motion.matches);update();motion.addEventListener('change',update);return()=>motion.removeEventListener('change',update);},[]);
 useEffect(()=>{
  const el=shelf.current;if(!el||hovered||focused||touching||paused||reduced||books.length<2||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  // Preserve the original LTR, 25px/second, back-and-forth motion. No copies or resets.
  let id=0,last=0,sign=1,position=el.scrollLeft;
  const tick=(now:number)=>{if(document.hidden){last=0;id=requestAnimationFrame(tick);return;}if(last){const max=el.scrollWidth-el.clientWidth;if(max>0){if(position>=max-1)sign=-1;if(position<=0)sign=1;position=Math.max(0,Math.min(max,position+sign*Math.min(now-last,50)*.025));el.scrollLeft=position;}}last=now;id=requestAnimationFrame(tick);};
  id=requestAnimationFrame(tick);return()=>cancelAnimationFrame(id);
 },[hovered,focused,touching,paused,reduced,books.length]);
 const move=(direction:number)=>{const el=shelf.current;if(el)el.scrollBy({left:direction*Math.max(160,el.clientWidth*.7),behavior:reduced?'auto':'smooth'});};
 if(!books.length)return null;
 return <section className="welcome-shelf" aria-labelledby="welcome-shelf-title" onMouseEnter={()=>setHovered(true)} onMouseLeave={()=>setHovered(false)} onFocusCapture={()=>setFocused(true)} onBlurCapture={e=>{if(!e.currentTarget.contains(e.relatedTarget as Node|null))setFocused(false);}}>
  <div className="welcome-shelf-heading"><h2 id="welcome-shelf-title"><T text="From Our Shelves"/></h2><div className="welcome-shelf-tools"><Link className="welcome-collection" href="/library?collection=academic"><T text="View Collection"/><span aria-hidden="true"> ↗</span></Link><div className="welcome-shelf-controls" role="group" aria-label={t('Bookshelf controls')}>
   <button type="button" onClick={()=>move(-1)} aria-label={t('Previous kithabs')} aria-controls={gridId}><ChevronLeft size={18} aria-hidden="true"/></button>
   <button className="welcome-motion-toggle" type="button" disabled={reduced} aria-pressed={paused||reduced} aria-label={t(reduced?'Shelf motion reduced':paused?'Resume shelf motion':'Pause shelf motion')} title={t(reduced?'Shelf motion reduced':paused?'Resume shelf motion':'Pause shelf motion')} onClick={()=>setPaused(p=>!p)}>{paused||reduced?<Play size={15} aria-hidden="true"/>:<Pause size={15} aria-hidden="true"/>}</button>
   <button type="button" onClick={()=>move(1)} aria-label={t('Next kithabs')} aria-controls={gridId}><ChevronRight size={18} aria-hidden="true"/></button>
  </div></div></div>
  <div ref={shelf} id={gridId} className="welcome-books" role="region" tabIndex={0} aria-label={t('Scroll to browse kithabs')} onTouchStart={()=>setTouching(true)} onTouchEnd={()=>setTouching(false)} onTouchCancel={()=>setTouching(false)}>
   {books.map((book,i)=><Link className={`welcome-book binding-${i%5}`} href={`/library/${book.slug}`} key={book.id} aria-label={book.title_ar}><div className="welcome-cover-frame"><KithabCover book={book}><div className="welcome-binding"><span className="binding-imprint">المكتبة الإسلامية الرقمية</span><h3 lang="ar" dir="rtl">{book.title_ar}</h3><p lang="ar" dir="rtl">{book.author.name_ar}</p><span className="binding-footer">MAKTABA DIGITAL</span></div></KithabCover></div></Link>)}
  </div>
 </section>;
}
