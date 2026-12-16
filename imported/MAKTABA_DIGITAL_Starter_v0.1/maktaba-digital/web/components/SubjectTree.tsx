"use client";
import {useState} from 'react';
import Link from 'next/link';
import {T,useUI} from './Interface';
import type {Category} from '@/lib/api';
import './subject-browser.css';
export default function SubjectTree({categories,parentId=null,bookCounts}:{categories:Category[];parentId?:number|null;bookCounts?:Record<number,number>}){
 const [q,setQ]=useState('');const {t}=useUI();
 const norm=(s:string)=>s.normalize('NFKC').replace(/[\u064B-\u065F\u0670\u0640]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').toLowerCase();
 const descendants=(id:number,seen=new Set<number>()):Category[]=>{if(seen.has(id))return [];seen.add(id);return categories.filter(c=>c.parent===id).flatMap(c=>[c,...descendants(c.id,seen)]);};
 const shown=categories.filter(c=>(c.parent||null)===parentId&&(!q||[c,...descendants(c.id)].some(x=>norm(x.name_ar).includes(norm(q)))));
 return <div className="fann-browser"><label className="subject-filter"><T text="Filter subjects"/><input dir="auto" value={q} onChange={e=>setQ(e.target.value)} placeholder={t('Filter subjects')}/></label><div className="fann-grid">{shown.map(c=>{const children=categories.filter(child=>child.parent===c.id);return <Link className="fann-card" key={c.id} href={children.length||parentId===null?'/subjects/'+c.slug:'/library?category='+encodeURIComponent(c.slug)}><span className="fann-name" lang="ar" dir="rtl">{c.name_ar}</span><span className="fann-meta">{children.length?<><b>{children.length}</b> <T text="subcategories inside"/></>:<><b>{bookCounts?.[c.id]??'—'}</b> <T text="available kithabs"/></>}</span><span className="fann-arrow" aria-hidden="true">↗</span></Link>;})}</div>{!shown.length&&<p role="status"><T text="No matching results."/></p>}</div>;
}
