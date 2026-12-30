import Link from 'next/link';
import {T} from './Interface';
import CatalogueRecovery from './CatalogueRecovery';
export default function CatalogueUnavailable(){return <section className="shell page"><h1><T text="Catalogue"/></h1><CatalogueRecovery/><p><Link href="/library"><T text="← Back to Library"/></Link></p></section>;}
