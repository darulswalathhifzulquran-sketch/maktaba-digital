
import Link from "next/link";

type ReaderProps = {
  searchParams: Promise<{
    volume?: string;
    title?: string;
  }>;
};

export default async function ReaderPage({
  searchParams,
}: ReaderProps) {
  const params = await searchParams;

  const volumeId = params.volume || "";
  const validVolume = /^[1-9]\d*$/.test(volumeId);

  const bookTitle = params.title || "Islamic Book";
  const pdfUrl = validVolume
    ? `/api/reader-pdf/${volumeId}`
    : "";

  return (
    <main
      style={{
        minHeight: "100vh",
        background: "#101F2C",
        color: "#FFFFFF",
        padding: "24px 16px",
      }}
    >
      <div
        style={{
          maxWidth: "1400px",
          margin: "0 auto",
        }}
      >
        <header
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "16px",
            paddingBottom: "22px",
            borderBottom: "1px solid #344653",
          }}
        >
          <div>
            <p
              style={{
                color: "#D8B579",
                fontSize: "12px",
                fontWeight: 700,
                letterSpacing: "1.5px",
              }}
            >
              MAKTABA DIGITAL
            </p>

            <h1
              style={{
                fontSize: "clamp(22px, 3vw, 32px)",
                margin: "10px 0",
              }}
            >
              PDF Reading Room
            </h1>

            <p
              style={{
                color: "#BBCBD4",
                fontFamily: "Amiri, serif",
                fontSize: "23px",
              }}
              lang="ar"
              dir="rtl"
            >
              {bookTitle}
            </p>
          </div>

          <Link
            href="/library"
            style={{
              textDecoration: "none",
              color: "#FFFFFF",
              border: "1px solid #50616D",
              borderRadius: "10px",
              padding: "12px 18px",
            }}
          >
            ← Back to Library
          </Link>
        </header>

        <section
          style={{
            marginTop: "24px",
            background: "#1C3444",
            border: "1px solid #344653",
            borderRadius: "16px",
            padding: "12px",
          }}
        >
          {validVolume ? (
            <iframe
              title={`${bookTitle} PDF Reader`}
              src={pdfUrl}
              style={{
                display: "block",
                width: "100%",
                height: "80vh",
                minHeight: "500px",
                border: "none",
                borderRadius: "10px",
                background: "#F7F5EF",
              }}
            />
          ) : (
            <div
              style={{
                padding: "80px 20px",
                textAlign: "center",
              }}
            >
              <h2>No PDF selected</h2>
              <p style={{ color: "#BBCBD4" }}>
                Select a book from the library
                to begin reading.
              </p>
            </div>
          )}
        </section>

        <footer
          style={{
            marginTop: "24px",
            textAlign: "center",
            color: "#AFC0CA",
            fontSize: "12px",
          }}
        >
          MAKTABA DIGITAL · A premium Islamic
          reading experience
        </footer>
      </div>
    </main>
  );
}
