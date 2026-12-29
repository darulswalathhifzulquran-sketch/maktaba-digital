import ScholarDirectory from '@/components/ScholarDirectory';
import CatalogueUnavailable from '@/components/CatalogueUnavailable';
import {getDirectory} from '@/lib/catalogue-directory';
export default async function Authors({searchParams}:{searchParams:Promise<Record<string,string|undefined>>}){const values=await searchParams;try{const data=await getDirectory();return <div className="shell page authors-page"><ScholarDirectory {...data} initialValues={values} description="Browse scholars, their recorded dates and available works."/></div>;}catch{return <CatalogueUnavailable/>;}}
