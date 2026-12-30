import {connection} from 'next/server';
import CatalogueRecovery from '@/components/CatalogueRecovery';
import type {Metadata} from 'next';
import {getSubjects} from '@/lib/subject-catalogue';
import {homeCatalogue,availableCollections} from '@/lib/home-editorial';
import LiveCatalogueStats from '@/components/LiveCatalogueStats';
import SmartLibrarySearch from '@/components/SmartLibrarySearch';
import {T} from '@/components/Interface';
import SubjectTree from '@/components/SubjectTree';
import ReadingDesk from '@/components/ReadingDesk';
import RecentKithabs from '@/components/RecentKithabs';
import FeaturedCollections from '@/components/FeaturedCollections';
import DailyKithab from '@/components/DailyKithab';
import ScholarDiscovery from '@/components/ScholarDiscovery';
import './home.css';
import './editorial-sections.css';
export const metadata:Metadata={title:'Maktaba Digital — Where Knowledge Transcends Time',description:'Explore classical Islamic texts, original PDF editions, scholarly collections and focused reading in Maktaba Digital.'};
export default async function Home(){await connection();const [catalogue,categories]=await Promise.all([homeCatalogue(),getSubjects().catch(()=>null)]);const subjects=categories||[],roots=subjects.filter(c=>!c.parent),counts=Object.fromEntries(subjects.map(c=>[c.id,c.book_count||0])),collections=availableCollections(subjects);return <div className="subject-home heritage-home">
<link rel="preload" as="image" href="/branding/library-interior-1200.webp" media="(max-width: 1024px)" fetchPriority="high"/><link rel="preload" as="image" href="/branding/library-interior.webp" media="(min-width: 1025px)" fetchPriority="high"/>
<link rel="preload" as="font" type="font/woff2" href="/fonts/heritage-cormorant-500.woff2" crossOrigin="anonymous"/>
<link rel="preload" as="font" type="font/woff2" href="/fonts/heritage-cormorant-500-italic.woff2" crossOrigin="anonymous"/>
<section className="home-hero" aria-labelledby="discovery-title"><div className="home-container home-hero-inner"><div className="home-hero-copy"><p className="home-arabic-identity" lang="ar" dir="rtl">المكتبة الإسلامية الرقمية</p><h1 id="discovery-title"><span><T text="Where Knowledge"/></span><em><T text="Transcends Time."/></em></h1><p className="home-introduction"><T text="Discover the enduring legacy of Islamic scholarship through classical texts, distinguished scholars, and the timeless pursuit of knowledge."/></p><SmartLibrarySearch categories={subjects}/></div><small className="home-photo-credit">Photo: <a href="https://commons.wikimedia.org/wiki/File:Duke_Humfrey%27s_Library_Interior_5,_Bodleian_Library,_Oxford,_UK_-_Diliff.jpg" target="_blank" rel="noreferrer">DAVID ILIFF</a> · <a href="https://creativecommons.org/licenses/by-sa/3.0/" target="_blank" rel="noreferrer">CC BY-SA 3.0</a></small></div></section>
<div className="home-statistics"><LiveCatalogueStats className="home-container home-catalogue-stats" initial={{kithabs:catalogue.recent?.count??null,authors:catalogue.authorCount,subjects:categories?roots.length:null}}/></div>
{(!categories||!catalogue.recent||catalogue.authorCount===null)&&<div className="home-container home-catalogue-recovery"><CatalogueRecovery/></div>}
<ReadingDesk bare hideWhenEmpty kithabs={catalogue.recent?.results||[]}/>
<FeaturedCollections collections={collections} limit={4}/>
<DailyKithab book={catalogue.daily}/>
<section className="home-container home-subjects" id="subjects" aria-labelledby="home-subject-title"><div className="home-section-heading"><h2 id="home-subject-title"><T text="Explore by subject"/></h2></div>{categories&&<SubjectTree categories={subjects} bookCounts={counts} featuredLimit={9} showFilter={false}/>}</section>
<RecentKithabs kithabs={catalogue.recent?.results||[]} editorial/>
<ScholarDiscovery authors={catalogue.scholars}/>
</div>;}
