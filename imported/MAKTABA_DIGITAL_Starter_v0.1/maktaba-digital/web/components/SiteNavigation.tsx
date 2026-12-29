"use client";
import Link from 'next/link';
import {usePathname} from 'next/navigation';
import {useState} from 'react';
import {T} from './Interface';
const items=[['/home','Home'],['/library','Library'],['/reading-rooms','Reading rooms'],['/authors','Authors'],['/regions','Regions'],['/years','Years'],['/empires','Empires'],['/my-library','My library'],['/search','Search']];
export default function SiteNavigation({adminUrl}:{adminUrl:string}){const path=usePathname(),[open,setOpen]=useState(false);return <div className="site-navigation"><button className="navigation-toggle" type="button" aria-expanded={open} aria-controls="primary-navigation" onClick={()=>setOpen(!open)}>☰ <T text="Menu"/></button><nav id="primary-navigation" className={open?'is-open':''} aria-label="Primary navigation">{items.map(([href,label])=><Link key={href} href={href} aria-current={path===href||path.startsWith(href+'/')?'page':undefined} onClick={()=>setOpen(false)}><T text={label}/></Link>)}<a href={adminUrl} target="_blank" rel="noreferrer"><T text="Admin"/> ↗</a></nav></div>;}
