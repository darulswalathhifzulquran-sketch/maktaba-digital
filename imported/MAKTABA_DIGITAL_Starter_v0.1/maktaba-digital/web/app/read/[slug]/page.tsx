import Link from 'next/link';
import {getJson,Paginated,Page,Book} from '@/lib/api';
export default async function Reader({params,searchParams}:{params:Promise<{slug:string}>,searchParams:Promise<{edition?:string;page?:string}>}){
const {slug}=await params;const q=await searchParams;const pos=Math.max(1,Number.parseInt(q.page||'1',10)||1);
const edition=q.edition||'';let data:Paginated<Page>|null=null;let book:Book|null=null;
try{[data,book]=await Promise.all([getJson<Paginated<Page>>(`/books/${encodeURIComponent(slug)}/pages/?page=${pos}${edition?`&edition=${encodeURIComponent(edition)}`:''}`),getJson<Book>(`/books/${encodeURIComponent(slug)}/`)])}catch{}
const current=data?.results?.[0];
const makeHref=(p:number)=>`/read/${encodeURIComponent(slug)}?page=${p}${edition?`&edition=${encodeURIComponent(edition)}`:''}`;
return <div className="shell page"><div className="readerhead"><Link href={`/library/${slug}`}>← Back to book</Link><div className="arabic">{book?.title_ar||slug}</div><span className="tag">Arabic Reader</span></div><div className="reading"><div className="readerhead"><span className="muted">Volume {current?.volume??'—'}</span><span className="muted">Page {current?.number??'—'}</span></div><hr style={{border:0,borderTop:'1px solid #eee9db',margin:'25px 0'}}/>{current?<article dir="rtl" lang="ar" className="arabic readertext">{current.text_ar}</article>:<p className="notice">No text found. Make sure the edition is verified and pages have been imported.</p>}</div><div className="paging"><Link className="btn" href={makeHref(Math.max(1,pos-1))}>← Previous</Link><Link className="btn" href={makeHref(pos+1)}>Next →</Link></div><p className="muted" style={{textAlign:'center'}}>Printed page number depends on the selected source edition.</p></div>
}
