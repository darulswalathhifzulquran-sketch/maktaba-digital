import Link from 'next/link';
import {notFound} from 'next/navigation';
import CatalogueBrowseNav from '@/components/CatalogueBrowseNav';
import SubjectTree from '@/components/SubjectTree';
import {T} from '@/components/Interface';
import {getSubjects,getSubjectBookCounts} from '@/lib/subject-catalogue';
import './subjects.css';
export default async function SubjectPage({params}:{params:Promise<{slug:string}>}){
 const {slug}=await params;const categories=await getSubjects().catch(()=>null);
 if(!categories)return <section className="shell page"><p role="alert"><T text="The catalogue is temporarily unavailable. Please try again."/></p><Link href="/home#subjects"><T text="Main subjects"/></Link></section>;
 const subject=categories.find(c=>c.slug===slug);if(!subject)notFound();const parent=categories.find(c=>c.id===subject.parent);const children=categories.filter(c=>c.parent===subject.id);const counts=await getSubjectBookCounts(categories).catch(()=>undefined);
 return <div className="subject-directory"><section className="shell page"><nav className="subject-breadcrumb" aria-label="Subject navigation"><Link href="/home#subjects"><T text="Main subjects"/></Link>{parent&&<Link href={'/subjects/'+parent.slug} lang="ar" dir="rtl">{parent.name_ar}</Link>}<span lang="ar" dir="rtl">{subject.name_ar}</span></nav><header className="subject-page-heading"><p>MAKTABA DIGITAL</p><h1 lang="ar" dir="rtl">{subject.name_ar}</h1><p>{children.length?<><b>{children.length}</b> <T text="subcategories inside"/> — <T text="Choose a subcategory to see its kithabs."/></>:<><b>{counts?.[subject.id]??'—'}</b> <T text="available kithabs"/></>}</p></header><CatalogueBrowseNav/><div className="subject-directory-actions"><Link className="back-link" href={parent?'/subjects/'+parent.slug:'/home#subjects'}><span aria-hidden="true">←</span><T text="Back"/> · {parent?<span lang="ar" dir="rtl">{parent.name_ar}</span>:<T text="Main subjects"/>}</Link><Link href={'/library?category='+encodeURIComponent(subject.slug)}><T text="View all kithabs in this subject"/> ↗</Link></div>{children.length?<SubjectTree categories={categories} parentId={subject.id} bookCounts={counts} showFilter={false}/>:<Link className="subject-open-collection" href={'/library?category='+encodeURIComponent(subject.slug)}><T text="Explore Kithab →"/></Link>}</section></div>;
}

