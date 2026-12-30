import {connection} from 'next/server';
import {T} from '@/components/Interface';
import CatalogueBrowseNav from '@/components/CatalogueBrowseNav';
import FeaturedCollections from '@/components/FeaturedCollections';
import CatalogueUnavailable from '@/components/CatalogueUnavailable';
import {getSubjects} from '@/lib/subject-catalogue';
import {availableCollections} from '@/lib/home-editorial';
import '../home/home.css';
import '../home/editorial-sections.css';
export default async function Collections(){await connection();const categories=await getSubjects().catch(()=>null);if(!categories)return <CatalogueUnavailable/>;return <div className="heritage-home collections-page"><div className="home-container page-intro"><h1><T text="Featured collections"/></h1><p><T text="Curated pathways through the available catalogue."/></p><CatalogueBrowseNav/></div><FeaturedCollections collections={availableCollections(categories)}/></div>;}
