// User-supplied covers keyed by the exact existing catalogue record.
export const bookCovers:Record<string,string>={
 'pdf-b810594cf3904aa3f553346f':'/covers/jam-al-jawami.webp',
 'pdf-d297cbece5652648f43e004b':'/covers/sharh-alfiyya.webp',
 'pdf-ff1c217498d189add0615e1a':'/covers/fath-al-muin.webp',
 'pdf-0bdf0a687c6079e34765e359':'/covers/mishkat-al-masabih.webp',
 'pdf-1df0a19eebabc708c36d038f':'/covers/qasas-al-nabiyyin.webp',
 'pdf-422705a8631989564398df86':'/covers/tafsir-al-baydawi.webp',
 'pdf-48696de2ea0daaad59d3e055':'/covers/al-ajnas-al-sughra.webp',
 'pdf-b5bc5b97065bfbd3b39524ee':'/covers/al-futuhat-al-ilahiyya.webp',
 'pdf-1ae1af7841b449df5e1d8e4a':'/covers/al-ajnas-al-kubra.webp',
 'pdf-4a58bb120a4019d5ce7f7020':'/covers/al-quran-al-karim.webp',
 'pdf-31f816a0b262a22de7ce1350':'/covers/al-mawlid-al-manqus.webp',
 'pdf-cd7560ec7284c8ac878ebe49':'/covers/al-mizan.webp',
 'pdf-1d7559b0e4e9abbd5005c322':'/covers/al-nahw-al-wadih-1-3.webp',
 'pdf-9dc6c500f12428b529036418':'/covers/al-nahw-al-wadih-1.webp',
 'pdf-baba83ce9a6eb178e0e15169':'/covers/ahda-sabil.webp',
};
export function coverFor(book:{slug:string;cover_url?:string}){return bookCovers[book.slug]||book.cover_url||'';}
