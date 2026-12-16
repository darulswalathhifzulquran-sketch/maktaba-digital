"use client";
import {T} from "@/components/Interface";
import {useEffect,useState} from "react";
import Link from "next/link";
import KithabCover from './KithabCover';
import {Book} from "@/lib/api";
import {hiddenRecent,hideRecent,restoreRecent} from "@/lib/reading";
export default function RecentKithabs({kithabs}:{kithabs:Book[]}){const [hidden,setHidden]=useState<number[]>([]);useEffect(()=>setHidden(hiddenRecent()),[]);const shown=kithabs.filter(k=>!hidden.includes(k.id)).slice(0,6);return <section className="shell section recent-kithabs"><div className="heading"><h2><T text="Recently added kithabs"/></h2><div>{!!hidden.length&&<button className="dismiss-kithab" onClick={()=>{restoreRecent();setHidden([]);}}><T text="Show hidden kithabs"/></button>}<Link href="/library"><T text="View library →"/></Link></div></div><p className="muted"><T text="Remove hides a kithab from this list on this device. It remains in the library."/></p><div className="grid">{shown.map(k=><article className="card bookcard" key={k.id}><button className="dismiss-kithab" aria-label={`Remove ${k.title_ar} from Recently Added`} onClick={()=>{hideRecent(k.id);setHidden(h=>[...h,k.id]);}}><T text="Remove ×"/></button><Link href={`/library/${k.slug}`}><KithabCover book={k} className="book-cover">۞</KithabCover><h3 className="arabic">{k.title_ar}</h3><p className="muted arabic" style={{fontSize:17}}>{k.author.name_ar}</p><span className="tag"><T text="Read kithab →"/></span></Link></article>)}</div>{!shown.length&&<p className="notice"><T text="No recent kithabs to show."/></p>}</section>;}
