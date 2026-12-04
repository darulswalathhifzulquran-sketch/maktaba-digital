import {T} from "@/components/Interface";
import Link from 'next/link';
import ReadingDesk from '@/components/ReadingDesk';
import RecentKithabs from '@/components/RecentKithabs';
import SubjectTree from '@/components/SubjectTree';
import SearchBox from '@/components/SearchBox';
import {getJson,Paginated,Book,Category} from '@/lib/api';
export default async function Home(){
let books:Book[]=[],categories:Category[]=[],unavailable=false;
try{ const [b,c]=await Promise.all([getJson<Paginated<Book>>('/books/?ordering=-created_at&collection=academic'),getJson<Paginated<Category>>('/categories/')]);books=b.results;categories=c.results; }catch{unavailable=true}
return <><div className="hero"><div className="shell"><div className="kicker">المكتبة الإسلامية الرقمية</div><h1><T text="Knowledge without"/><br/><T text="boundaries."/></h1><p><T text="Read verified Arabic texts, explore classical scholarship, and discover references with a modern scholarly reading experience."/></p><SearchBox/></div></div><ReadingDesk/><div className="shell section"><div className="heading"><h2><T text="Explore subjects"/></h2><Link href="/library"><T text="All kithabs →"/></Link></div><SubjectTree categories={categories}/></div>{unavailable&&<p className="shell notice"><T text="The catalogue is temporarily unavailable. Please try again."/></p>}<RecentKithabs kithabs={books}/></>}
