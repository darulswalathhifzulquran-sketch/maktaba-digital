import {T} from "@/components/Interface";

import Link from "next/link";
import { getJson, Paginated, Book } from "@/lib/api";
import styles from "./library.module.css";

export default async function Library({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; category?: string; collection?:string }>;
}) {
  const params = await searchParams;
  let data: Paginated<Book> | null = null;

  try {
    data = await getJson<Paginated<Book>>(
      `/books/?page=${encodeURIComponent(params.page || "1")}${params.category ? "&category=" + encodeURIComponent(params.category) : "&collection=" + encodeURIComponent(params.collection || "academic")}`
    );
  } catch {
    // Keep the library accessible when the API is unavailable.
  }

  let books = data?.results || [];

  const currentPage = Math.max(1, Number(params.page) || 1);

  const pageHref = (page: number) => {
    const query = new URLSearchParams();
    query.set("page", String(page));

    if (params.collection) query.set("collection",params.collection);
    if (params.category) {
      query.set("category", params.category);
    }

    return `/library?${query.toString()}`;
  };

  return (
    <main className={styles.library}>
      <section className={styles.hero}>
        <p className={styles.eyebrow}>
          MAKTABA DIGITAL · ISLAMIC KNOWLEDGE LIBRARY
        </p>

        <h1 className={styles.title}>
          <T text="Explore the Library"/></h1>

        <div className={styles.arabicTitle} lang="ar" dir="rtl">
          المكتبة الإسلامية
        </div>

        <p className={styles.description}>
          <T text="Discover classical Islamic kithabs in a beautifully organized digital library. Read, explore, and continue your journey of knowledge."/></p>
      </section>

      <section className={styles.content}><nav className="collection-switch" aria-label="Kithab collections"><Link href="/library"><T text="Academic Kithabs"/></Link><Link href="/library?category=awrad"><T text="Mawlid, Ratib & Adhkar"/></Link><Link href="/library?collection=all"><T text="All Kithabs"/></Link></nav>
        <div style={{ marginBottom: 28 }}>
          <h2 style={{ fontSize: 25, fontWeight: 700 }}>
            <T text="Discover Kithabs"/></h2>

          <p style={{ color: "#667784", marginTop: 8 }}>
            <T text="Explore our collection of Islamic literature."/></p>
        </div>

        <div className={styles.bookGrid}>
          {books.map((book) => (
            <Link
              href={`/library/${book.slug}`}
              key={book.id}
              className={styles.bookCard}
            >
              <div className={styles.bookCover}>
                <span
                  style={{
                    fontFamily: '"Amiri", serif',
                    fontSize: 30,
                    lineHeight: 1.6,
                  }}
                  lang="ar"
                  dir="rtl"
                >
                  {book.title_ar}
                </span>
              </div>

              <h3 className={styles.bookTitle} lang="ar">
                {book.title_ar}
              </h3>

              <p className={styles.author} lang="ar">
                {book.author.name_ar}
              </p>

              <span className={styles.openBook}>
                <T text="Explore Kithab →"/></span>
            </Link>
          ))}
        </div>

        {!books.length && (
          <p className={styles.empty}>
            <T text="No published kithabs found in this collection."/></p>
        )}

        <nav
          className={styles.pagination}
          aria-label="Library pagination"
        >
          {data?.previous && currentPage > 1 && (
            <Link
              className={styles.pageButton}
              href={pageHref(currentPage - 1)}
            >
              <T text="← Previous"/></Link>
          )}

          {data?.next && (
            <Link
              className={styles.pageButton}
              href={pageHref(currentPage + 1)}
            >
              <T text="Next →"/></Link>
          )}
        </nav>
      </section>
    </main>
  );
}
