import type {Book} from './api';

export function hasKnownAuthor(book: Book): boolean {
  return !!book.author.name_ar.trim() && !['غير محدد في بيانات النسخة', 'كلام الله تعالى'].includes(book.author.name_ar);
}

export function selectRelatedBooks(book: Book, candidates: Book[]): Book[] {
  const knownAuthor = hasKnownAuthor(book);
  const subjectIds = new Set(book.categories.map(c => c.id));
  const family = (title: string) => title.replace(/\s*[—–-]\s*الجزء\s+.+$/, '').trim();
  const score = (candidate: Book) =>
    (knownAuthor && candidate.author.id === book.author.id ? 5 : 0) +
    candidate.categories.reduce((sum, c) => sum + (subjectIds.has(c.id) ? (c.parent ? 3 : 1) : 0), 0);
  return [...new Map(candidates.map(b => [b.id, b])).values()]
    .filter(b => b.id !== book.id && score(b) > 0 &&
      !(b.author.id === book.author.id && family(b.title_ar) === family(book.title_ar)))
    .sort((a, b) => score(b) - score(a) || a.id - b.id)
    .slice(0, 4);
}

