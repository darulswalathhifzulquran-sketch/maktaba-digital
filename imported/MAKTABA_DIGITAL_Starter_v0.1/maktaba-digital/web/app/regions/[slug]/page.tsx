import {notFound} from 'next/navigation';
import Link from 'next/link';
import {T} from '@/components/Interface';
import ScholarDirectory from '@/components/ScholarDirectory';
import CatalogueUnavailable from '@/components/CatalogueUnavailable';
import {getDirectory,directoryBooks,regions,inRegion} from '@/lib/catalogue-directory';
export default async function Page({params}:{params:Promise<{slug:string}>}){const {slug}=await params;let data;try{data=await getDirectory();}catch{return <CatalogueUnavailable/>;}const {authors,books}=data;const region=regions.find(r=>r.slug===slug);if(!region&&slug!=='unrecorded')notFound();const title=region?.name||'Region not recorded',arabicTitle=region?.ar||'لم تسجل المنطقة',selected=authors.filter(a=>inRegion(a,slug));return <div className="shell page"><Link className="back-link" href="/regions">← <T text="Regions"/></Link><ScholarDirectory authors={selected} books={directoryBooks(selected,books)} title={title} arabicTitle={arabicTitle} description="Places named in the existing author biographies. These are scholarly connections, not nationality labels." /></div>;}
