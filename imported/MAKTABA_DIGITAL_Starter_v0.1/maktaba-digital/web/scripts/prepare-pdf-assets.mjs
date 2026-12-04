import { cpSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { createRequire } from 'node:module';
const require=createRequire(import.meta.url);
const source=dirname(require.resolve('pdfjs-dist/package.json'));
for (const folder of ['wasm','standard_fonts','cmaps']) {
 const destination=join('public','pdfjs',folder);
 mkdirSync(destination,{recursive:true});
 cpSync(join(source,folder),destination,{recursive:true});
}
