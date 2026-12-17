import KithabCover from '@/components/KithabCover';
import {coverFor} from '@/lib/book-covers';
import {T} from "@/components/Interface";

import Link from "next/link";
import {FavoriteButton} from "@/components/MyShelf";
import { getJson, Book } from "@/lib/api";

type PDFVolume = {
  id: number;
  number: number;
  title?: string;
};

type PDFEdition = {
  id: number;
  name: string;
  verified: boolean;
  publisher?:string;editor?:string;year?:string;source_url?:string;rights_note?:string;
  volumes?: PDFVolume[];
};

export default async function BookDetail({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  let book: Book | null = null;

  try {
    book = await getJson<Book>(
      `/books/${encodeURIComponent(slug)}/`
    );
  } catch {
    // Show a friendly error below.
  }

  if (!book) {
    return (
      <main className="shell page">
        <h1><T text="Kithab unavailable"/></h1>
        <p><T text="This kithab is not currently available."/></p>
        <Link href="/library"><T text="← Back to Library"/></Link>
      </main>
    );
  }

  const editions = (book.editions || []) as PDFEdition[];

  return (
    <main className="book-detail book-detail-page"
      style={{
        background: "#F7F5F0",
        minHeight: "100vh",
        padding: "48px 20px",
      }}
    >
      <div style={{ maxWidth: "1000px", margin: "auto" }}>
        <Link
          href="/library"
          className="back-link"
          style={{
            color: "#174F50",
            textDecoration: "none",
          }}
        >
          <T text="← Back to Library"/></Link>

        <article className="book-detail-card"
          style={{
            background: "#FFFFFF",
            border: "1px solid #E7E3DA",
            borderRadius: "20px",
            padding: "clamp(24px, 5vw, 48px)",
            marginTop: "26px",
          }}
        >
          <p
            style={{
              color: "#A77C38",
              fontSize: "12px",
              fontWeight: 700,
              letterSpacing: "2px",
            }}
          >
            MAKTABA DIGITAL · KITHAB COLLECTION
          </p>

          {coverFor(book)&&<div className="book-detail-cover"><KithabCover book={book}/></div>}

          <h1
            lang="ar"
            dir="rtl"
            style={{
              fontFamily: "Amiri, serif",
              fontSize: "clamp(30px, 5vw, 45px)",
              lineHeight: 1.8,
              color: "#102A35",
            }}
          >
            {book.title_ar}
          </h1>

          <h2
            lang="ar"
            dir="rtl"
            style={{
              fontFamily: "Amiri, serif",
              fontSize: "24px",
              fontWeight: 400,
              color: "#547078",
            }}
          >
            {!["غير محدد في بيانات النسخة","كلام الله تعالى"].includes(book.author.name_ar)?<Link href={`/authors/${book.author.id}`}>{book.author.name_ar}</Link>:book.author.name_ar}
          </h2>

          <p
            lang="ar"
            dir="rtl"
            style={{
              fontFamily: "Amiri, serif",
              fontSize: "20px",
              marginTop: "22px",
            }}
          >
            {book.description}
          </p>

          <div className="collection-switch"><Link href={`/search?target=text&book=${book.slug}`}><T text="Search this kithab"/></Link>{book.text_available&&<Link href={`/read/${book.slug}`}><T text="Read verified text"/></Link>}<Link href={`/enquiries?reference=${encodeURIComponent("/library/"+book.slug)}`}><T text="Report a correction"/></Link></div><FavoriteButton slug={book.slug} title={book.title_ar} author={book.author.name_ar}/><div>{book.categories.map(c=><Link className="tag arabic" key={c.id} href={`/library?category=${c.slug}`}>{c.name_ar}</Link>)}</div>{editions.map(e=><details className="edition-card" key={e.id}><summary lang="ar">{e.name} · <T text="Edition details"/></summary><dl>{[["Publisher",e.publisher],["Editor",e.editor],["Publication year",e.year]].map(([label,value])=>value&&<div key={label}><dt><T text={label!}/></dt><dd dir="auto">{value}</dd></div>)}{e.source_url&&<div><dt><T text="Source"/></dt><dd><a href={e.source_url} target="_blank" rel="noreferrer"><T text="View source ↗"/></a></dd></div>}{e.rights_note&&<div><dt><T text="Edition provenance"/></dt><dd dir="auto">{e.rights_note}</dd></div>}</dl><p className="muted"><T text="PDF page numbers can differ from the printed page numbering."/></p></details>)}
          <hr
            style={{
              border: 0,
              borderTop: "1px solid #E7E3DA",
              margin: "32px 0",
            }}
          />

          <h3
            style={{
              color: "#102A35",
              fontSize: "23px",
              marginBottom: "12px",
            }}
          >
            <T text="Read this kithab"/></h3>

          <p style={{ color: "#64757A" }}>
            <T text="Select a volume to open the original PDF."/></p>

          {editions.flatMap((edition) =>
            (edition.volumes || []).map((volume) => (
              <div
                key={`${edition.id}-${volume.id}`}
                style={{
                  border: "1px solid #E7E3DA",
                  borderRadius: "14px",
                  padding: "20px",
                  marginTop: "16px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  flexWrap: "wrap",
                  gap: "16px",
                }}
              >
                <div>
                  <strong><T text="Volume"/>{" "}{volume.number}</strong>
                  <p
                    lang="ar"
                    dir="rtl"
                    style={{
                      fontFamily: "Amiri, serif",
                      color: "#64757A",
                      fontSize: "18px",
                      marginTop: "8px",
                    }}
                  >
                    {volume.title || edition.name}
                  </p>
                </div>

                <Link
                  href={`/reader?volume=${volume.id}&title=${encodeURIComponent(book.title_ar)}`}
                  style={{
                    background: "#145C56",
                    color: "#FFFFFF",
                    padding: "13px 22px",
                    borderRadius: "10px",
                    textDecoration: "none",
                    fontWeight: 600,
                  }}
                >
                  <T text="Read PDF →"/></Link><a className="tag" href={`/api/reader-pdf/${volume.id}`} download={`${book.slug}.pdf`}><T text="Download PDF"/></a>
              </div>
            ))
          )}

          {!editions.some(
            (edition) => (edition.volumes || []).length > 0
          ) && (
            <p style={{ color: "#64757A" }}>
              <T text="No PDF volumes are currently listed."/></p>
          )}
        </article>
      </div>
    </main>
  );
}
