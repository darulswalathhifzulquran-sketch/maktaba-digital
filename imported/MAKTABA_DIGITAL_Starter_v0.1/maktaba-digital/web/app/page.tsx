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
    <section className="vintage-masthead shell">
      <p className="edition-label">MAKTABA DIGITAL <span>المكتبة الإسلامية الرقمية</span></p>
      <div className="masthead-body"><div><p className="vintage-kicker">THE LIBRARY &amp; READING ROOM</p><h1 lang="ar" dir="rtl">تراثٌ يُقرأ.<br/><span>ومعرفةٌ تتجدّد.</span></h1><p className="masthead-english">A living collection of Islamic scholarship.</p><p className="masthead-description"><T text="Explore classical scholarship, verified Arabic texts, and enduring references through a calm, contemporary library experience."/></p></div><aside className="catalogue-desk"><span className="vintage-kicker">CATALOGUE / فهرس المكتبة</span><h2 lang="ar" dir="rtl">ابدأ رحلتك مع كتاب</h2><SearchBox/><nav aria-label="Library discovery"><Link href="/library"><T text="Library"/><span>01</span></Link><Link href="/authors"><T text="Authors"/><span>02</span></Link><Link href="/reading-rooms"><T text="Reading rooms"/><span>03</span></Link><Link href="/search"><T text="Advanced search"/><span>04</span></Link></nav></aside></div>
      <div className="catalogue-colophon"><span>READ · REFLECT · RETURN</span><span lang="ar">كتبٌ، وفنونٌ، وأعلامٌ</span><Link href="/help"><T text="Library guide"/></Link></div>
    </section>
    <RecentKithabs kithabs={books}/>
    <ReadingDesk/>

    <section className="shell section section-subjects">
      <div className="heading"><div><span className="section-label">THE COLLECTION</span><h2><T text="Browse by subject" /></h2></div><Link className="text-link" href="/library"><T text="View full catalogue →" /></Link></div>
      <SubjectTree categories={categories}/>
    </section>

    {unavailable&&<p className="shell notice"><T text="The catalogue is temporarily unavailable. Please try again." /></p>}
  </>
}
