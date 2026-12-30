import RelatedKithabs from '@/components/RelatedKithabs';
import {relatedBooks} from '@/lib/related-books';
import BookAbout from '@/components/BookAbout';
import VolumePicker from '@/components/VolumePicker';
import {getCatalogueBooks} from '@/lib/subject-catalogue';
import KithabCover from '@/components/KithabCover';
import {T} from '@/components/Interface';
import Link from 'next/link';
import {BookOpen,FileText,ArrowRight} from 'lucide-react';
import {FavoriteButton} from '@/components/MyShelf';
import {getJson,Book} from '@/lib/api';
import {bookIntroduction} from '@/lib/book-introductions';
type PDFEdition={id:number;name:string;verified:boolean;publisher?:string;editor?:string;year?:string;source_url?:string;rights_note?:string;volumes?:{id:number;number:number;title?:string}[]};
export default async function BookDetail({params}:{params:Promise<{slug:string}>}){
 const {slug}=await params;let book:Book|null=null;try{book=await getJson<Book>(`/books/${encodeURIComponent(slug)}/`);}catch{}
 if(!book)return <section className="shell page"><h1><T text="Kithab unavailable"/></h1><p><T text="This kithab is not currently available."/></p><Link href="/library"><T text="← Back to Library"/></Link></section>;
 const editions=(book.editions||[]) as PDFEdition[],volumes=editions.flatMap(e=>e.volumes||[]),first=volumes[0],intro=bookIntroduction(book);
 const partBase=(title:string)=>title.replace(/\s*[—–-]\s*الجزء\s+.+$/,'').trim();
 let parts:{slug:string;title:string}[]=[];if(partBase(book.title_ar)!==book.title_ar){try{parts=(await getCatalogueBooks()).filter(b=>b.author.id===book.author.id&&partBase(b.title_ar)===partBase(book!.title_ar)).map(b=>({slug:b.slug,title:b.title_ar}));}catch{}}
 const related=await relatedBooks(book).catch(()=>[]);
 const reader=(id:number)=>`/reader?volume=${id}&title=${encodeURIComponent(book.title_ar)}&book=${encodeURIComponent(book.slug)}`;
 return <div className="book-detail-page book-profile"><div className="shell page">
  <Link className="back-link" href="/library"><T text="← Back to Library"/></Link>
  <article className="profile-grid">
   <aside className="profile-portrait">
    <KithabCover book={book} className="profile-cover"><span className="arabic" lang="ar" dir="rtl">{book.title_ar}</span><span className="cover-author" lang="ar" dir="rtl">{book.author.name_ar}</span></KithabCover>
    <VolumePicker volumes={editions.flatMap(e=>(e.volumes||[]).map(v=>({...v,edition:e.name})))} title={book.title_ar} slug={book.slug} parts={parts} combined={/الأجزاء/.test(book.title_ar)}/>
    <div className="profile-actions"><FavoriteButton slug={book.slug} title={book.title_ar} author={book.author.name_ar}/><a className="format-shortcut" href="#reading-formats"><FileText size={15}/><span>e‑Book · PDF</span></a></div>
   </aside>
   <div className="profile-information">
    <div className="profile-subjects">{book.categories.map(c=><Link key={c.id} href={`/subjects/${c.slug}`} lang="ar" dir="rtl">{c.name_ar}</Link>)}</div>
    <h1 lang="ar" dir="rtl">{book.title_ar}</h1>
    <p className="profile-author" lang="ar" dir="rtl">{!['غير محدد في بيانات النسخة','كلام الله تعالى'].includes(book.author.name_ar)?<Link href={`/authors/${book.author.id}`}>{book.author.name_ar}</Link>:book.author.name_ar}</p>
    <BookAbout book={book} intro={intro}/>
    <dl className="profile-facts"><div><dt><T text="Format"/></dt><dd>PDF</dd></div><div><dt><T text="Volumes"/></dt><dd>{volumes.length||'—'}</dd></div><div><dt><T text="Editions"/></dt><dd>{editions.length||'—'}</dd></div><div><dt><T text="Text edition"/></dt><dd><T text={book.text_available?'Available':'Not yet available'}/></dd></div></dl>
    <section className="profile-formats" id="reading-formats"><h2><T text="Choose a reading format"/></h2><div className="format-options">{first?<Link className="format-option" href={reader(first.id)}><FileText size={19}/><span><strong>PDF</strong><small><T text="Original scanned pages"/></small></span><ArrowRight size={16}/></Link>:<span className="format-option unavailable"><T text="No PDF volumes are currently listed."/></span>}{book.text_available?<Link className="format-option" href={`/read/${book.slug}`}><BookOpen size={19}/><span><strong>e‑Book</strong><small><T text="Read verified text"/></small></span><ArrowRight size={16}/></Link>:<div className="format-option unavailable" aria-disabled="true"><BookOpen size={19}/><span><strong>e‑Book</strong><small><T text="Text edition not yet available"/></small></span></div>}</div></section>
    <nav className="profile-utilities"><Link href={`/search?target=text&book=${book.slug}`}><T text="Search this kithab"/></Link><Link href={`/enquiries?reference=${encodeURIComponent('/library/'+book.slug)}`}><T text="Report a correction"/></Link></nav>
   </div>
  </article>
  <div className="profile-editions"><section className="volume-collection"><h2><T text="Read this kithab"/></h2><p className="muted"><T text="Select a volume to open the original PDF."/></p>{editions.flatMap(e=>(e.volumes||[]).map(v=><article className="volume-row" key={`${e.id}-${v.id}`}><div><strong className="volume-number"><T text="Volume"/> {v.number}</strong><p className="arabic" lang="ar" dir="rtl">{v.title||e.name}</p></div><Link className="btn" href={reader(v.id)}><BookOpen size={16}/><T text="Read PDF →"/></Link></article>))}{!first&&<p className="notice"><T text="No PDF volumes are currently listed."/></p>}</section>
   <section className="profile-edition-details"><h2><T text="Edition details"/></h2>{book.description&&<p className="edition-catalogue-note arabic" lang="ar" dir="rtl">{book.description}</p>}{editions.map(e=><details className="edition-card" key={e.id}><summary lang="ar">{e.name}</summary><dl>{[['Publisher',e.publisher],['Editor',e.editor],['Publication year',e.year]].map(([label,value])=>value&&<div key={label}><dt><T text={label!}/></dt><dd dir="auto">{value}</dd></div>)}{e.source_url&&<div><dt><T text="Source"/></dt><dd><a href={e.source_url} target="_blank" rel="noreferrer"><T text="View source ↗"/></a></dd></div>}{e.rights_note&&<div><dt><T text="Edition provenance"/></dt><dd dir="auto">{e.rights_note}</dd></div>}</dl><p className="muted"><T text="PDF page numbers can differ from the printed page numbering."/></p></details>)}</section></div>
 <RelatedKithabs books={related}/>
 </div></div>;
}
