import sharp from 'sharp';
import {mkdir} from 'node:fs/promises';
const source=new URL('../public/branding/maktaba-logo.png',import.meta.url);
const out=new URL('../public/branding/',import.meta.url);
await mkdir(out,{recursive:true});
for(const size of [32,180,192,512])await sharp(source.pathname).resize(size,size,{fit:'contain',background:{r:0,g:0,b:0,alpha:0}}).png().toFile(new URL(`icon-${size}.png`,out).pathname);
