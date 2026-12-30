import {unstable_cache} from 'next/cache';
import {API,Author,Book,Category,Paginated} from './api';
import {countSubjectBooks} from './subject-counts';
// Cache complete public snapshots. A failed later page must never replace a
// previously successful directory with a partial or empty collection.
async function all<T>(api:string,path:string):Promise<T[]>{const items:T[]=[];for(let page=1;page<=200;page++){const response=await fetch(`${api}${path}${path.includes('?')?'&':'?'}page=${page}`,{cache:'no-store',signal:AbortSignal.timeout(20000)});if(!response.ok)throw Error('Catalogue temporarily unavailable');const data:Paginated<T>=await response.json();if(!Array.isArray(data.results))throw Error('Invalid catalogue response');items.push(...data.results);if(!data.next)return items;}throw Error('Catalogue pagination limit exceeded');}
const subjects=unstable_cache((api:string)=>all<Category>(api,'/categories/'),['maktaba-subjects-complete-v2'],{revalidate:300});
const books=unstable_cache((api:string)=>all<Book>(api,'/books/?collection=all'),['maktaba-books-complete-v2'],{revalidate:300});
const authors=unstable_cache((api:string)=>all<Author>(api,'/authors/'),['maktaba-authors-complete-v2'],{revalidate:300});
export const getSubjects=()=>subjects(API);
export const getCatalogueBooks=()=>books(API);
export const getCatalogueAuthors=()=>authors(API);
export async function getSubjectBookCounts(categories:Category[]){return countSubjectBooks(categories,await getCatalogueBooks());}
