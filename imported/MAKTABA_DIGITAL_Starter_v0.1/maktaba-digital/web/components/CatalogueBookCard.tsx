import Link from 'next/link';
import KithabCover from './KithabCover';
import {T} from './Interface';
import type {Book} from '@/lib/api';
export default function CatalogueBookCard({book,priority=false}:{book:Book;priority?:boolean}){return <Link className="catalogue-book" href={'/library/'+book.slug}><KithabCover book={book} priority={priority} className="catalogue-book-cover"><span lang="ar" dir="rtl">{book.title_ar}</span><small lang="ar" dir="rtl">{book.author.name_ar}</small></KithabCover><div className="catalogue-book-caption"><h3 lang="ar" dir="rtl" title={book.title_ar}>{book.title_ar}</h3><p lang="ar" dir="rtl" title={book.author.name_ar}>{book.author.name_ar}</p><span><T text="Explore Kithab →"/></span></div></Link>;}
