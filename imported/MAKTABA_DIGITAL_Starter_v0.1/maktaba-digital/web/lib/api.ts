export const API = typeof window === 'undefined'
  ? (process.env.BACKEND_API_URL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/v1').replace(/\/+$/, '')
  : (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/v1').replace(/\/+$/, '');
export type Author = { id:number; name_ar:string; name_en:string; biography?:string; death_year_ah?:number|null;birth_year_ah?:number|null;full_name?:string;source_url?:string;specialties?:string;notable_works?:string[];book_count?:number };
export type Category = {id:number;name_ar:string;slug:string;book_count?:number;parent?:number|null};
export type Book = {cover_url?:string;id:number;title_ar:string;title_en:string;slug:string;author:Author;categories:Category[];description:string;text_available?:boolean;editions?:{id:number;name:string;verified:boolean}[]};
export type Page = {id:number;number:number;volume:number;chapter:number|null;text_ar:string;display_label?:string;volume_number?:number;edition?:number;pdf_page_number?:number|null;book_title?:string;book_slug?:string};
export type Paginated<T> = {count:number;next:string|null;previous:string|null;results:T[]};
export async function getJson<T>(path:string):Promise<T>{
  const res=await fetch(`${API}${path}`,{cache:'no-store'});
  if(!res.ok) throw new Error(`API error ${res.status}`);
  return res.json() as Promise<T>;
}

export async function getAll<T>(path:string):Promise<T[]>{let result:T[]=[];let page=1;while(page<=200){const data=await getJson<Paginated<T>>(`${path}${path.includes('?')?'&':'?'}page=${page}`);result.push(...data.results);if(!data.next)break;page++;}return result;}
