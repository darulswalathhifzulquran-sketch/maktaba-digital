import {T} from "@/components/Interface";
import SubjectTree from "@/components/SubjectTree";
import Link from "next/link";
import ReadingDesk from "@/components/ReadingDesk";
import {getSubjects} from "@/lib/subject-catalogue";
import {getJson,Category,Paginated} from "@/lib/api";
export const dynamic='force-dynamic';
export default async function Rooms(){let categories:Category[]=[];try{categories=await getSubjects();}catch{}return <><section className="rooms-hero editorial-page-hero"><div className="shell"><p className="room-eyebrow">MAKTABA DIGITAL · READING ROOMS</p><h1><T text="A quiet place."/><br/><T text="A world of knowledge."/></h1><p><T text="Choose a subject, open an original edition, and make space for focused study."/></p><div className="room-features"><span><T text="Original PDF editions"/></span><span><T text="Bookmarks & notes"/></span><span><T text="Automatic reading progress"/></span></div></div></section><ReadingDesk/><section className="shell section rooms-content"><div className="heading"><div><p className="room-eyebrow"><T text="EXPLORE BY SUBJECT"/></p><h2><T text="Find your reading room"/></h2></div><Link href="/library"><T text="All kithabs →"/></Link></div><SubjectTree categories={categories}/></section></>;}
