'use client';
import {useState} from 'react';
import {useRouter} from 'next/navigation';
export default function SearchBox({initial=''}:{initial?:string}){
  const [q,setQ]=useState(initial);const router=useRouter();
  return <form className="searchbar" onSubmit={e=>{e.preventDefault();if(q.trim().length>=2)router.push(`/search?q=${encodeURIComponent(q.trim())}`)}}><input dir="auto" aria-label="Search Arabic books" placeholder="ابحث في الكتب والمؤلفين والنصوص..." value={q} onChange={e=>setQ(e.target.value)}/><button type="submit">Search →</button></form>
}
