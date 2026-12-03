import Link from 'next/link';
import SearchBox from '@/components/SearchBox';
import {getJson,Paginated,Page} from '@/lib/api';
export default async function Search({searchParams}:{searchParams:Promise<{q?:string;page?:string}>}){
const {q='',page='1'}=await searchParams;let results:Paginated<Page>|null=null;
if(q.trim().length>=2){try{results=await getJson<Paginated<Page>>(`/search/?q=${encodeURIComponent(q)}&page=${encodeURIComponent(page)}`)}catch{}}
return <div className="shell page"><h1>بحث — Arabic Text Search</h1><p className="muted">Diacritic-insensitive basic search across approved editions.</p><SearchBox initial={q}/>{q.length>=2&&<p>{results?.count??0} matching pages found</p>}{results?.results.map(p=><div className="card" key={p.id} style={{margin:'13px 0'}}><span className="tag">Page {p.number} • Volume ID {p.volume}</span><p className="arabic">{p.text_ar.slice(0,550)}{p.text_ar.length>550?'…':''}</p><p className="muted">Edition and book metadata enrichment is planned for the next iteration.</p></div>)}{q.length>=2&&!results?.results.length&&<p className="notice">No matching published pages (or the API is not running).</p>}{results?.next&&<Link className="btn" href={`?q=${encodeURIComponent(q)}&page=${Number(page)+1}`}>Next results →</Link>}</div>
}
