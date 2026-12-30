"use client";
import Link from 'next/link';
import {usePathname} from 'next/navigation';
import {useEffect,useRef,useState} from 'react';
import {T} from './Interface';
const items=[['/home','Home'],['/library','Library'],['/reading-rooms','Reading rooms'],['/authors','Authors'],['/regions','Regions'],['/years','Years'],['/empires','Empires'],['/my-library','My library'],['/search','Search']];
export default function SiteNavigation({adminUrl}:{adminUrl:string}){
 const path=usePathname(),[open,setOpen]=useState(false),root=useRef<HTMLDivElement>(null),toggle=useRef<HTMLButtonElement>(null);
 useEffect(()=>{
  if(!open)return;
  const key=(e:KeyboardEvent)=>{if(e.key==='Escape'){setOpen(false);toggle.current?.focus();}};
  const outside=(e:PointerEvent)=>{if(!root.current?.contains(e.target as Node))setOpen(false);};
  const media=matchMedia('(max-width:1280px)'),resize=()=>{if(!media.matches)setOpen(false);};
  document.addEventListener('keydown',key);document.addEventListener('pointerdown',outside);media.addEventListener('change',resize);
  return()=>{document.removeEventListener('keydown',key);document.removeEventListener('pointerdown',outside);media.removeEventListener('change',resize);};
 },[open]);
 return <div ref={root} className="site-navigation" onBlur={e=>{if(e.relatedTarget&&!e.currentTarget.contains(e.relatedTarget as Node))setOpen(false);}}>
  <button ref={toggle} className="navigation-toggle" type="button" aria-expanded={open} aria-controls="primary-navigation" onClick={()=>setOpen(!open)}><span aria-hidden="true">{open?'×':'☰'}</span> <T text="Menu"/></button>
  <nav id="primary-navigation" className={open?'is-open':''} aria-label="Primary navigation">{items.map(([href,label])=><Link key={href} href={href} aria-current={path===href||path.startsWith(href+'/')?'page':undefined} onClick={()=>setOpen(false)}><T text={label}/></Link>)}<a href={adminUrl} target="_blank" rel="noreferrer"><T text="Admin"/> ↗</a></nav>
 </div>;
}
