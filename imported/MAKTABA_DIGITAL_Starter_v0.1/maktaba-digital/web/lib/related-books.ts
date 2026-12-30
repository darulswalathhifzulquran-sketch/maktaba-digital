import type {Book, Paginated} from './api';
import {editorialJson} from './home-editorial';

import {hasKnownAuthor, selectRelatedBooks} from './related-selection';

export async function relatedBooks(book: Book): Promise<Book[]> {
  const queries = hasKnownAuthor(book) ? ['/books/?collection=all&author=' + book.author.id] : [];
  const subjects = book.categories.map(c => c.slug).join(',');
  if (subjects) queries.push('/books/?collection=all&category=' + encodeURIComponent(subjects));
  const results = await Promise.allSettled(queries.map(query => editorialJson<Paginated<Book>>(query)));
  return selectRelatedBooks(book, results.flatMap(result => result.status === 'fulfilled' ? result.value.results : []));
}
