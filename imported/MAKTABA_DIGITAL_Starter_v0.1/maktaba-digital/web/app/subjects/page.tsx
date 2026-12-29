import {connection} from 'next/server';
import {T} from '@/components/Interface';
import SubjectTree from '@/components/SubjectTree';
import CatalogueBrowseNav from '@/components/CatalogueBrowseNav';
import CatalogueUnavailable from '@/components/CatalogueUnavailable';
import {getSubjects,getSubjectBookCounts} from '@/lib/subject-catalogue';
import './[slug]/subjects.css';
export default async function Subjects(){await connection();const categories=await getSubjects().catch(()=>null);if(!categories)return <CatalogueUnavailable/>;const counts=await getSubjectBookCounts(categories).catch(()=>undefined);return <div className="subject-directory"><section className="shell page"><div className="browse-heading"><div><p className="room-eyebrow">MAKTABA DIGITAL</p><h1><T text="Subjects"/></h1><p><T text="Choose a subcategory to see its kithabs."/></p></div><span className="browse-count">{categories.filter(c=>!c.parent).length}</span></div><CatalogueBrowseNav/><SubjectTree categories={categories} bookCounts={counts}/></section></div>;}