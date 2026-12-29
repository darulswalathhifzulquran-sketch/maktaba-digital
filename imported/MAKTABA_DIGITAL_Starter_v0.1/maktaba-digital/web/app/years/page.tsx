import {connection} from 'next/server';
import AtlasDirectory from '@/components/AtlasDirectory';
import CatalogueUnavailable from '@/components/CatalogueUnavailable';
import {T} from '@/components/Interface';
import {getDirectory,directoryBooks} from '@/lib/catalogue-directory';
export default async function Page(){await connection();try{const {authors,books}=await getDirectory();const entries=[...[...new Set(authors.flatMap(a=>a.death_year_ah?[Math.ceil(a.death_year_ah/100)]:[]))].sort((a,b)=>a-b).map(c=>{const selected=authors.filter(a=>a.death_year_ah&&Math.ceil(a.death_year_ah/100)===c);return {slug:String(c),name:`${(c-1)*100+1}–${c*100} AH`,ar:`${(c-1)*100+1}–${c*100} هـ`,authors:selected.length,books:directoryBooks(selected,books).length};}),{slug:'unrecorded',name:'Date not recorded',ar:'لم يسجل التاريخ',authors:authors.filter(a=>!a.death_year_ah).length,books:directoryBooks(authors.filter(a=>!a.death_year_ah),books).length}];return <div className="shell page"><AtlasDirectory kind="years" entries={entries} note="Browse by the recorded death year of each scholar in the Hijri calendar. Unrecorded dates are kept separate."/></div>;}catch{return <CatalogueUnavailable/>;}}
