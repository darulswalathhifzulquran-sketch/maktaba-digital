import type {Metadata} from 'next';
import {getSubjects,getSubjectBookCounts,getCatalogueBooks} from '@/lib/subject-catalogue';
import LiveCatalogueStats from '@/components/LiveCatalogueStats';
import SmartLibrarySearch from '@/components/SmartLibrarySearch';
import {T} from '@/components/Interface';
import SubjectTree from '@/components/SubjectTree';
import ReadingDesk from '@/components/ReadingDesk';
import RecentKithabs from '@/components/RecentKithabs';
import {getJson,Paginated,Book,Author} from '@/lib/api';
import './home.css';

export const metadata:Metadata={title:'Maktaba Digital — The Legacy of Knowledge',description:'Discover classical Islamic texts, distinguished scholars and subjects. Search the catalogue and read original editions in Maktaba Digital.'};
export default async function SubjectHome(){
 const [b,c,a]=await Promise.allSettled([getJson<Paginated<Book>>('/books/?collection=all&sort=recent'),getSubjects(),getJson<Paginated<Author>>('/authors/')]);
 const data=b.status==='fulfilled'?b.value:null,books=data?.results||[],categories=c.status==='fulfilled'?c.value:[],roots=categories.filter(c=>!c.parent),authorCount=a.status==='fulfilled'?a.value.count:null;
 const [bookCounts,shelfKithabs]=await Promise.all([getSubjectBookCounts(categories).catch(()=>undefined),getCatalogueBooks().catch(()=>books)]);
 return <div className="subject-home heritage-home">
  <link rel="preload" as="font" type="font/woff" href="/fonts/heritage-cormorant-500.woff" crossOrigin="anonymous"/>
  <link rel="preload" as="font" type="font/woff" href="/fonts/heritage-cormorant-500-italic.woff" crossOrigin="anonymous"/>
  <section className="home-hero" aria-labelledby="discovery-title">
   <div className="home-container home-hero-inner">
    <div className="home-hero-copy">
     <p className="home-arabic-identity" lang="ar" dir="rtl">المكتبة الإسلامية الرقمية</p>
     <h1 id="discovery-title"><span><T text="The Legacy of Knowledge."/></span><em><T text="Beyond generations."/></em></h1>
     <p className="home-introduction"><T text="Explore classical texts and the enduring heritage of Islamic scholarship through a digital library dedicated to learning, discovery and preservation."/></p>
     <SmartLibrarySearch categories={categories}/>
    </div>
    <small className="home-photo-credit">Photo: <a href="https://commons.wikimedia.org/wiki/File:Duke_Humfrey%27s_Library_Interior_5,_Bodleian_Library,_Oxford,_UK_-_Diliff.jpg" target="_blank" rel="noreferrer">DAVID ILIFF</a> · <a href="https://creativecommons.org/licenses/by-sa/3.0/" target="_blank" rel="noreferrer">CC BY-SA 3.0</a></small>
   </div>
  </section>
  <div className="home-statistics"><LiveCatalogueStats className="home-container home-catalogue-stats" initial={{kithabs:data?.count??null,authors:authorCount,subjects:c.status==='fulfilled'?roots.length:null}}/></div>
  <ReadingDesk bare kithabs={shelfKithabs}/>
  <section className="home-container home-subjects" id="subjects" aria-labelledby="home-subject-title">
   <div className="home-section-heading"><h2 id="home-subject-title"><T text="Explore by subject"/></h2></div>
   {c.status==='rejected'?<p className="notice" role="alert"><T text="The catalogue is temporarily unavailable. Please try again."/></p>:<SubjectTree categories={categories} bookCounts={bookCounts} featuredLimit={9} showFilter={false}/>}
  </section>
  <RecentKithabs kithabs={books} editorial/>
 </div>;
}
