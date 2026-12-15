import {T} from "@/components/Interface";
import Link from "next/link";
import ReadingDesk from "@/components/ReadingDesk";
import RecentKithabs from "@/components/RecentKithabs";
import SubjectTree from "@/components/SubjectTree";
import SearchBox from "@/components/SearchBox";
import {getJson,Paginated,Book,Category} from "@/lib/api";

export default async function Home(){
  let books:Book[]=[],categories:Category[]=[],unavailable=false;
  try{
    const [b,c]=await Promise.all([
      getJson<Paginated<Book>>('/books/?ordering=-created_at&collection=academic'),
      getJson<Paginated<Category>>('/categories/')
    ]);
    books=b.results; categories=c.results;
  }catch{ unavailable=true; }

  return <>
    <section className="hero">
      <div className="shell hero-grid">
        <div className="hero-copy">
          <div className="kicker"><span className="kicker-rule"/>المكتبة الإسلامية الرقمية</div>
          <h1><T text="A considered place for" /><br/><em><T text="serious reading." /></em></h1>
          <p><T text="Explore classical scholarship, verified Arabic texts, and enduring references through a calm, contemporary library experience." /></p>
          <SearchBox/>
          <div className="hero-notes"><span>Curated Islamic scholarship</span><span>Arabic-first reading</span></div>
        </div>
        <div className="hero-archive" aria-hidden="true">
          <div className="archive-frame"><div className="archive-label">THE DIGITAL MAKTABA</div><div className="archive-arabic">مكتبة</div><div className="archive-line"/><div className="archive-meta">TEXTS · REFERENCES · MEMORY</div></div>
        </div>
      </div>
    </section>

    <section className="shell trust-strip" aria-label="Library highlights">
      <div><strong>01</strong><span>Verified references</span></div>
      <div><strong>02</strong><span>Arabic-first catalogue</span></div>
      <div><strong>03</strong><span>Thoughtful reading rooms</span></div>
    </section>

    <ReadingDesk/>

    <section className="shell section section-subjects">
      <div className="heading"><div><span className="section-label">THE COLLECTION</span><h2><T text="Browse by subject" /></h2></div><Link className="text-link" href="/library"><T text="View full catalogue →" /></Link></div>
      <SubjectTree categories={categories}/>
    </section>

    {unavailable&&<p className="shell notice"><T text="The catalogue is temporarily unavailable. Please try again." /></p>}
    <RecentKithabs kithabs={books}/>
  </>
}
