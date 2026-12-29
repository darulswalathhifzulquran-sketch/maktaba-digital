import {notFound} from 'next/navigation';
import Link from 'next/link';
import {T} from '@/components/Interface';
import ScholarDirectory from '@/components/ScholarDirectory';
import CatalogueUnavailable from '@/components/CatalogueUnavailable';
import {getDirectory,directoryBooks} from '@/lib/catalogue-directory';
export default async function Page({params}:{params:Promise<{slug:string}>}){const {slug}=await params;let data;try{data=await getDirectory();}catch{return <CatalogueUnavailable/>;}const {authors,books}=data;if(slug!=='unrecorded'&&!/^(?:[1-9]|1[0-5])$/.test(slug))notFound();const c=Number(slug),title=slug==='unrecorded'?'Date not recorded':`${(c-1)*100+1}–${c*100} AH`,arabicTitle=slug==='unrecorded'?'لم يسجل التاريخ':`${(c-1)*100+1}–${c*100} هـ`,selected=authors.filter(a=>slug==='unrecorded'?!a.death_year_ah:!!a.death_year_ah&&Math.ceil(a.death_year_ah/100)===c);return <div className="shell page"><Link className="back-link" href="/years">← <T text="Years"/></Link><ScholarDirectory authors={selected} books={directoryBooks(selected,books)} title={title} arabicTitle={arabicTitle} description="Browse by the recorded death year of each scholar in the Hijri calendar. Unrecorded dates are kept separate." /></div>;}
