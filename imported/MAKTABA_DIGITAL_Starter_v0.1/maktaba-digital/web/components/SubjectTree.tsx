"use client";
import {useId,useState} from 'react';
import Link from 'next/link';
import {T,useUI} from './Interface';
import type {Category} from '@/lib/api';
import './subject-browser.css';
export default function SubjectTree({categories,parentId=null,bookCounts,featuredLimit,showFilter=true}:{categories:Category[];parentId?:number|null;bookCounts?:Record<number,number>;featuredLimit?:number;showFilter?:boolean}){
 const [q,setQ]=useState(''),[expanded,setExpanded]=useState(false);const gridId=useId();const {t}=useUI();
 const norm=(s:string)=>s.normalize('NFKC').replace(/[\u064B-\u065F\u0670\u0640]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').toLowerCase();
 const descendants=(id:number,seen=new Set<number>()):Category[]=>{if(seen.has(id))return [];seen.add(id);return categories.filter(c=>c.parent===id).flatMap(c=>[c,...descendants(c.id,seen)]);};
 const matches=categories.filter(c=>(c.parent||null)===parentId&&(!q||[c,...descendants(c.id)].some(x=>norm(x.name_ar).includes(norm(q)))));
 const preferred=['القرآن والتجويد','التفسير','الحديث','الفقه الشافعي','أصول الفقه','العقيدة','السيرة والشمائل','النحو','التصوف'];
 const ordered=featuredLimit?[...matches].sort((a,b)=>{const rank=(n:string)=>{const i=preferred.indexOf(n);return i<0?preferred.length:i;};return rank(a.name_ar)-rank(b.name_ar);}):matches;
 const shown=featuredLimit&&!expanded&&!q.trim()?ordered.slice(0,featuredLimit):ordered;
 return <div className="fann-browser">{showFilter&&<label className="subject-filter"><T text="Filter subjects"/><input dir="auto" value={q} onChange={e=>setQ(e.target.value)} placeholder={t('Filter subjects')}/></label>}<div className="fann-grid" id={gridId}>{shown.map(c=>{const children=categories.filter(child=>child.parent===c.id);return <Link className="fann-card" key={c.id} href={children.length||parentId===null?'/subjects/'+c.slug:'/library?category='+encodeURIComponent(c.slug)}><span className="fann-name" lang="ar" dir="rtl">{c.name_ar}</span><span className="fann-meta">{children.length?<><b>{children.length}</b> <T text="subcategories inside"/></>:<><b>{bookCounts?.[c.id]??'—'}</b> <T text="available kithabs"/></>}</span><span className="fann-arrow" aria-hidden="true">↗</span></Link>;})}</div>{featuredLimit&&matches.length>featuredLimit&&!q.trim()&&<div className="subject-more"><button type="button" aria-expanded={expanded} aria-controls={gridId} onClick={()=>setExpanded(!expanded)}><T text={expanded?"Show fewer subjects":"Show all subjects"}/> <span aria-hidden="true">{expanded?"−":"+"}</span></button></div>}{!shown.length&&<p role="status"><T text="No matching results."/></p>}</div>;
}
