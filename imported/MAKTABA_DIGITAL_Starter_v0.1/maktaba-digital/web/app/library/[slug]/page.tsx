import {T} from "@/components/Interface";

import Link from "next/link";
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
    <main
      style={{
        background: "#F7F5F0",
        minHeight: "100vh",
        padding: "48px 20px",
      }}
    >
      <div style={{ maxWidth: "1000px", margin: "auto" }}>
        <Link
          href="/library"
          style={{
            color: "#174F50",
            textDecoration: "none",
          }}
        >
          <T text="← Back to Library"/></Link>

        <article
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
                  <T text="Read PDF →"/></Link>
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
