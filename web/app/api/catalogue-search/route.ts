import {NextRequest,NextResponse} from 'next/server';
import {API} from '@/lib/api';
// Only public catalogue endpoints are exposed; no arbitrary URLs or credentials.
export async function GET(request:NextRequest){
  const params=request.nextUrl.searchParams;
  const kind=params.get('kind');
  if(kind!=='books'&&kind!=='authors')return NextResponse.json({error:'Invalid catalogue scope'},{status:400});
  const query=new URLSearchParams();
  const q=params.get('q')?.trim().slice(0,250);
  const category=params.get('category')?.trim().slice(0,120);
  if(q)query.set('q',q);
  if(kind==='books'&&category)query.set('category',category);
  if(!q&&!category)return NextResponse.json({error:'A search query is required'},{status:400});
  try{
    const response=await fetch(`${API}/${kind}/?${query}`,{cache:'force-cache',next:{revalidate:60},signal:AbortSignal.timeout(20000)});
    if(!response.ok)return NextResponse.json({error:'Catalogue temporarily unavailable'},{status:response.status===429?429:502});
    return NextResponse.json(await response.json(),{headers:{'Cache-Control':'no-store'}});
  }catch{return NextResponse.json({error:'Catalogue temporarily unavailable'},{status:502});}
}
