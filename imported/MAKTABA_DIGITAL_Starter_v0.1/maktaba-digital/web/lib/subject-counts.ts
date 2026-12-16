import type {Book,Category} from './api';
export function countSubjectBooks(categories:Category[],books:Book[]){
 const parents=new Map(categories.map(c=>[c.id,c.parent]));
 const counts:Record<number,number>=Object.fromEntries(categories.map(c=>[c.id,0]));const seenBooks=new Set<number>();
 for(const book of books){if(seenBooks.has(book.id))continue;seenBooks.add(book.id);const included=new Set<number>();
 for(const c of book.categories){let id:number|null|undefined=c.id;const visited=new Set<number>();while(id!=null&&!visited.has(id)){visited.add(id);included.add(id);id=parents.get(id);}}
 for(const id of included)if(id in counts)counts[id]++;}return counts;
}
