import {API,Author,Book,Category,Paginated} from './api';
import {countSubjectBooks} from './subject-counts';
async function all<T>(path:string):Promise<T[]>{
 const items:T[]=[];for(let page=1;page<=200;page++){
 const response=await fetch(`${API}${path}${path.includes('?')?'&':'?'}page=${page}`,{cache:'force-cache',next:{revalidate:300},signal:AbortSignal.timeout(15000)});
 if(!response.ok)throw Error('Catalogue temporarily unavailable');const data:Paginated<T>=await response.json();items.push(...data.results);if(!data.next)return items;
 }throw Error('Catalogue pagination limit exceeded');
}
export const getSubjects=()=>all<Category>('/categories/');
export const getCatalogueBooks=()=>all<Book>('/books/?collection=all');
export async function getSubjectBookCounts(categories:Category[]){return countSubjectBooks(categories,await getCatalogueBooks());}

export const getCatalogueAuthors=()=>all<Author>('/authors/');
