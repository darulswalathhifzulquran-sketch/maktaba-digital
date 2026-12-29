import {connection} from 'next/server';
import AtlasDirectory from '@/components/AtlasDirectory';
import CatalogueUnavailable from '@/components/CatalogueUnavailable';
import {T} from '@/components/Interface';
import {getDirectory,directoryBooks,regions,inRegion} from '@/lib/catalogue-directory';
export default async function Page(){await connection();try{const {authors,books}=await getDirectory();const entries=[...regions.map(r=>{const selected=authors.filter(a=>inRegion(a,r.slug));return {...r,authors:selected.length,books:directoryBooks(selected,books).length};}),{slug:'unrecorded',name:'Region not recorded',ar:'لم تسجل المنطقة',authors:authors.filter(a=>inRegion(a,'unrecorded')).length,books:directoryBooks(authors.filter(a=>inRegion(a,'unrecorded')),books).length}];return <div className="shell page"><AtlasDirectory kind="regions" entries={entries} note="Places named in the existing author biographies. These are scholarly connections, not nationality labels."/></div>;}catch{return <CatalogueUnavailable/>;}}
