import type {MetadataRoute} from 'next';
import {getAll,Book,Author} from '@/lib/api';
export default async function sitemap():Promise<MetadataRoute.Sitemap>{const base='https://maktaba-digital.onrender.com';let books:Book[]=[],authors:Author[]=[];try{[books,authors]=await Promise.all([getAll<Book>('/books/'),getAll<Author>('/authors/')]);}catch{}return [...['/','/home','/library','/authors','/subjects','/regions','/years','/empires','/search','/help','/enquiries'].map(p=>({url:base+p})),...books.map(b=>({url:base+'/library/'+b.slug})),...authors.map(a=>({url:base+'/authors/'+a.id}))];}
