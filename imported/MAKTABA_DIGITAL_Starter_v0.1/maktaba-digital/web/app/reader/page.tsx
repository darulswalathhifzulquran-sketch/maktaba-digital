import {T} from "@/components/Interface";
import Link from "next/link";
import PDFViewer from "@/components/pdf/PDFViewer";
export default async function Reader({searchParams}:{searchParams:Promise<{volume?:string;title?:string;page?:string;book?:string}>}){const p=await searchParams;const valid=/^[1-9]\d*$/.test(p.volume||"");return <div className="reading-page">{valid?<PDFViewer url={`/api/reader-pdf/${p.volume}`} backHref={p.book&&/^[a-zA-Z0-9_-]+$/.test(p.book)?`/library/${p.book}`:"/reading-rooms"} volume={p.volume} initialPage={p.page&&/^\d+$/.test(p.page)?Math.max(1,Number(p.page)):undefined} title={p.title||"Islamic Kithab"}/>:<div className="shell page"><h1><T text="Your reading room"/></h1><p><T text="Select a kithab to begin reading."/></p><Link className="btn" href="/library"><T text="Browse library →"/></Link></div>}</div>;}

