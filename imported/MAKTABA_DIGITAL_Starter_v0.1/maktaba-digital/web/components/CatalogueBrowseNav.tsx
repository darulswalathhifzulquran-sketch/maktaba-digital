"use client";
import Link from 'next/link';
import {usePathname} from 'next/navigation';
import {T} from './Interface';
const links=[['/subjects','Subjects'],['/authors','Authors'],['/regions','Regions'],['/years','Years'],['/empires','Empires']];
export default function CatalogueBrowseNav(){const path=usePathname();return <nav className="catalogue-browse-nav" aria-label="Browse catalogue">{links.map(([href,label])=><Link href={href} key={href} aria-current={path===href||path.startsWith(href+'/')?'page':undefined}><T text={label}/></Link>)}</nav>;}
