"use client";
import {useState,type ReactNode} from 'react';
import {coverFor} from '@/lib/book-covers';
import './kithab-cover.css';
export default function KithabCover({book,className='',children}:{book:{slug:string;title_ar:string;cover_url?:string};className?:string;children?:ReactNode}){
 const src=coverFor(book);const [failed,setFailed]=useState('');const show=src&&failed!==src;
 return <div className={`${className}${show?' has-kithab-cover':''}`}>{show?<img src={src} width={768} height={1152} alt={book.title_ar} loading="lazy" decoding="async" onError={()=>setFailed(src)}/>:children}</div>;
}
