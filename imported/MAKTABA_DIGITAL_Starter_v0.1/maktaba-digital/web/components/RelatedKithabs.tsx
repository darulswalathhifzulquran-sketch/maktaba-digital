import {T} from './Interface';
import CatalogueBookCard from './CatalogueBookCard';
import type {Book} from '@/lib/api';
export default function RelatedKithabs({books}:{books:Book[]}){if(!books.length)return null;return <section className="related-kithabs"><h2><T text="Related kithabs"/></h2><p className="muted"><T text="Selected from the same author or documented subjects."/></p><div className="search-books-grid">{books.map(book=><CatalogueBookCard key={book.id} book={book}/>)}</div></section>;}
