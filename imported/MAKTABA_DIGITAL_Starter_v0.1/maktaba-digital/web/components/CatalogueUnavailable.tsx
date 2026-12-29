import Link from 'next/link';
import {T} from './Interface';
export default function CatalogueUnavailable(){return <section className="shell page"><h1><T text="Catalogue"/></h1><p role="alert"><T text="The catalogue is temporarily unavailable. Please try again."/></p><Link href="/library"><T text="← Back to Library"/></Link></section>;}
