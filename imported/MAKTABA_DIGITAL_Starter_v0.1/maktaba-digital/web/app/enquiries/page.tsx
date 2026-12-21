import {T} from '@/components/Interface';
import EnquiryForm from '@/components/EnquiryForm';
export default async function Enquiries({searchParams}:{searchParams:Promise<{reference?:string}>}){const p=await searchParams;return <div className="shell page enquiries-page"><div className="page-intro"><h1><T text="Enquiries & corrections"/></h1><p><T text="Report a catalogue error, a missing PDF page or a reading problem. Include the kithab and page reference."/></p></div><EnquiryForm reference={(p.reference||'').slice(0,500)}/></div>;}

