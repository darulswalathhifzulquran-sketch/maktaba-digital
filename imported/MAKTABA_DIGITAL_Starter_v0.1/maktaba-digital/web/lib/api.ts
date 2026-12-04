export const API = typeof window === 'undefined'
  ? (process.env.BACKEND_API_URL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/v1').replace(/\/+$/, '')
  : (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/v1').replace(/\/+$/, '');
export type Author = { id:number; name_ar:string; name_en:string; biography?:string; death_year_ah?:number|null };
export type Category = {id:number;name_ar:string;slug:string;parent?:number|null};
export type Book = {id:number;title_ar:string;title_en:string;slug:string;author:Author;categories:Category[];description:string;editions?:{id:number;name:string;verified:boolean}[]};
export type Page = {id:number;number:number;volume:number;chapter:number|null;text_ar:string};
export type Paginated<T> = {count:number;next:string|null;previous:string|null;results:T[]};
export async function getJson<T>(path:string):Promise<T>{
  const res=await fetch(`${API}${path}`,{cache:'no-store'});
  if(!res.ok) throw new Error(`API error ${res.status}`);
  return res.json() as Promise<T>;
}
