import {cache} from 'react';
import {Author,Book} from './api';
import {getCatalogueBooks,getCatalogueAuthors} from './subject-catalogue';
export const getDirectory=cache(async()=>{const [authors,books]=await Promise.all([getCatalogueAuthors(),getCatalogueBooks()]);return {authors,books};});
// Match documented places in biographies, never a scholar's nisba or an inferred nationality.
const normalise=(s:string)=>s.normalize('NFKD').replace(/[\u064b-\u065f\u0670\u0640]/g,'').replace(/[أإآ]/g,'ا');
export const regions=[
 {slug:'egypt',name:'Egypt',ar:'مصر',places:['مصر','القاهرة','دسوق','سنيكة','منية عجيل']},
 {slug:'levant',name:'Levant',ar:'بلاد الشام',places:['الشام','دمشق','غزة','نوى','حوران']},
 {slug:'hijaz',name:'Hijaz',ar:'الحجاز',places:['الحجاز','مكة','المدينة']},
 {slug:'iraq',name:'Iraq',ar:'العراق',places:['العراق','بغداد','الكوفة','البصرة']},
 {slug:'khurasan',name:'Khurasan',ar:'خراسان',places:['خراسان','نيسابور','هراة','طوس','سرخس','نسا']},
 {slug:'iran',name:'Iranian scholarly centres',ar:'مراكز العلم في إيران',places:['شيراز','قزوين','جرجان','تبريز','البيضاء','بيهق']},
 {slug:'central-asia',name:'Central Asia',ar:'آسيا الوسطى',places:['بخارى','سمرقند','ترمذ','خوارزم']},
 {slug:'india',name:'India & Malabar',ar:'الهند ومليبار',places:['الهند','مليبار']},
 {slug:'andalus',name:'Al-Andalus',ar:'الأندلس',places:['الأندلس','قرطبة','جيان']},
 {slug:'maghreb',name:'Maghreb',ar:'المغرب العربي',places:['الجزائر','بسكرة','المغرب']},
];
export function inRegion(a:Author,slug:string):boolean{if(slug==='unrecorded')return !regions.some(r=>inRegion(a,r.slug));const r=regions.find(r=>r.slug===slug);if(!r)return false;const bio=normalise(a.biography||'');return r.places.some(p=>{const term=normalise(p);return bio.split(/[\s،؛.:()«»]+/).some(word=>word===term||word==='ب'+term||word==='و'+term||word==='بال'+term.replace(/^ال/,''));});}
export const empireSource='https://www.metmuseum.org/toah/hd/isru/hd_isru.htm';
// Date ranges are historical context, not claims of a scholar's political affiliation.
export const empires=[
 {slug:'rashidun',name:'Rashidun Caliphate',ar:'الخلافة الراشدة',start:11,end:40},
 {slug:'umayyad',name:'Umayyad Caliphate',ar:'الدولة الأموية',start:41,end:132},
 {slug:'abbasid-iraq',name:'Abbasid Caliphate · Iraq',ar:'الخلافة العباسية في العراق',start:132,end:656},
 {slug:'fatimid',name:'Fatimid Caliphate',ar:'الدولة الفاطمية',start:297,end:567},
 {slug:'ayyubid',name:'Ayyubid Dynasty · Egypt',ar:'الدولة الأيوبية في مصر',start:564,end:650},
 {slug:'mamluk-bahri',name:'Bahri Mamluks',ar:'المماليك البحرية',start:648,end:792},
 {slug:'mamluk-burji',name:'Burji Mamluks',ar:'المماليك البرجية',start:784,end:922},
 {slug:'timurid',name:'Timurid Dynasty',ar:'الدولة التيمورية',start:771,end:912},
 {slug:'ottoman',name:'Ottoman Dynasty',ar:'السلالة العثمانية',start:680,end:1342},
 {slug:'mughal',name:'Mughal Empire',ar:'الدولة المغولية في الهند',start:932,end:1274},
];
export function inPeriod(a:Author,start:number,end:number){const death=a.death_year_ah;if(!death)return false;const birth=a.birth_year_ah;return birth?birth<=end&&death>=start:death>=start&&death<=end;}
export function directoryBooks(authors:Author[],books:Book[]){const ids=new Set(authors.map(a=>a.id));return books.filter(b=>ids.has(b.author.id));}
