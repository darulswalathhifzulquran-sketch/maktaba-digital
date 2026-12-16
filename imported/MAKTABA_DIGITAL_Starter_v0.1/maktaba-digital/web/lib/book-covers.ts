// User-supplied covers keyed by the exact existing catalogue record.
export const bookCovers:Record<string,string>={
 'pdf-b810594cf3904aa3f553346f':'/covers/jam-al-jawami.webp',
 'pdf-d297cbece5652648f43e004b':'/covers/sharh-alfiyya.webp',
 'pdf-ff1c217498d189add0615e1a':'/covers/fath-al-muin.webp',
 'pdf-0bdf0a687c6079e34765e359':'/covers/mishkat-al-masabih.webp',
 'pdf-1df0a19eebabc708c36d038f':'/covers/qasas-al-nabiyyin.webp',
};
export function coverFor(book:{slug:string;cover_url?:string}){return bookCovers[book.slug]||book.cover_url||'';}
