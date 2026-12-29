import {unstable_cache} from 'next/cache';
import {API,type Book,type Paginated} from './api';
import {coverFor} from './book-covers';

// Only public catalogue metadata is cached. Private files, sessions and reader
// data never pass through this loader. Cache the complete list atomically so a
// failed later page cannot replace a previously successful shelf with an empty one.
async function loadCatalogue():Promise<Book[]>{
 const books:Book[]=[];
 for(let page=1;page<=200;page++){
  let data:Paginated<Book>|undefined;
  for(let attempt=0;attempt<2;attempt++){
   try{
    const response=await fetch(`${API}/books/?collection=academic&sort=recent&page=${page}`,{cache:'no-store',signal:AbortSignal.timeout(10000)});
    if(!response.ok)throw new Error(`Welcome catalogue: ${response.status}`);
    const result=await response.json() as Paginated<Book>;
    if(!Array.isArray(result.results))throw new Error('Invalid welcome catalogue');
    data=result;break;
   }catch(error){if(attempt===1)throw error;}
  }
  if(!data)throw new Error('Welcome catalogue unavailable');
  books.push(...data.results);
  if(!data.next){
   if(typeof data.count==='number'&&books.length<data.count)throw new Error('Incomplete welcome catalogue');
   return books.sort((a,b)=>Number(!!coverFor(b))-Number(!!coverFor(a)));
  }
 }
 throw new Error('Welcome catalogue pagination limit exceeded');
}
export const getWelcomeCatalogue=unstable_cache(loadCatalogue,['welcome-public-catalogue-v1',API],{revalidate:300});
