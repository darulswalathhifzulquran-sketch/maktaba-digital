import {NextResponse} from 'next/server';
import {getWelcomeCatalogue} from '@/lib/welcome-catalogue';
// A fixed public collection; callers cannot supply upstream URLs, credentials,
// arbitrary paths or private PDF identifiers.
export async function GET(){
 try{return NextResponse.json({books:await getWelcomeCatalogue()},{headers:{'Cache-Control':'no-store'}});}
 catch{return NextResponse.json({error:'Catalogue temporarily unavailable'},{status:503,headers:{'Cache-Control':'no-store','Retry-After':'10'}});}
}
