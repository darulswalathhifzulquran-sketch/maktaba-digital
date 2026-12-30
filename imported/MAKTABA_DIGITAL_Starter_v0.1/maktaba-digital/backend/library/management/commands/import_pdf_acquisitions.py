"""Validate an audited PDF bundle; optionally import unpublished drafts only."""
import hashlib
import json
import re
import uuid
from pathlib import Path
from urllib.parse import urlparse

from django.core.files import File
from django.core.files.storage import default_storage
from django.core.management.base import BaseCommand, CommandError
from django.db import transaction
from library.models import Author, Book, Category, Edition, Volume


class Command(BaseCommand):
    help = 'Dry-run a verified PDF acquisition manifest. --apply-drafts never publishes books.'

    def add_arguments(self, parser):
        parser.add_argument('manifest')
        parser.add_argument('--apply-drafts', action='store_true')

    def handle(self, *args, **options):
        manifest_path = Path(options['manifest']).resolve()
        try:
            payload = json.loads(manifest_path.read_text(encoding='utf-8'))
        except (OSError, ValueError) as exc:
            raise CommandError('Cannot read acquisition manifest.') from exc
        records = payload.get('books', [])
        if payload.get('version') != 1 or not isinstance(records, list) or not records:
            raise CommandError('Expected a version 1 manifest with books.')
        root = manifest_path.parent
        checked = []
        seen_hashes = set()
        for row in records:
            required = ['title_ar', 'author_ar', 'slug', 'edition', 'source_url', 'rights_note', 'rights_url', 'volumes']
            if any(not row.get(key) for key in required):
                raise CommandError('Missing required bibliographic or rights information.')
            if not isinstance(row['slug'], str) or not re.fullmatch(r'[A-Za-z0-9_-]{1,180}', row['slug']):
                raise CommandError('Invalid book slug.')
            if row.get('review_status') != 'approved-for-draft':
                raise CommandError('A record has not passed acquisition review.')
            for key in ['source_url', 'rights_url']:
                if urlparse(row[key]).scheme != 'https' or not urlparse(row[key]).netloc:
                    raise CommandError('Source and rights references must use HTTPS.')
            if Book.objects.filter(slug=row['slug']).exists() or Edition.objects.filter(source_url=row['source_url']).exists():
                raise CommandError('An existing slug or edition source would be duplicated.')
            numbers = set()
            files = []
            for volume in row['volumes']:
                number = volume.get('number')
                if not isinstance(number, int) or isinstance(number, bool) or number < 1 or number in numbers:
                    raise CommandError('Invalid or duplicate volume number.')
                numbers.add(number)
                path = (root / volume.get('file', '')).resolve()
                if root not in path.parents or path.suffix.lower() != '.pdf' or not path.is_file():
                    raise CommandError('A PDF is missing, unsupported or outside the bundle.')
                if path.stat().st_size > 100 * 1024 * 1024:
                    raise CommandError('A PDF exceeds this batch workflow\'s 100 MiB file limit.')
                digest = hashlib.sha256()
                with path.open('rb') as stream:
                    if stream.read(5) != b'%PDF-':
                        raise CommandError('Invalid PDF signature.')
                    stream.seek(0)
                    for chunk in iter(lambda: stream.read(1024 * 1024), b''):
                        digest.update(chunk)
                checksum = digest.hexdigest()
                if checksum != volume.get('sha256') or checksum in seen_hashes or Edition.objects.filter(rights_note__contains=checksum).exists():
                    raise CommandError('Checksum mismatch or duplicate PDF in this batch.')
                if not isinstance(volume.get('page_count'), int) or volume['page_count'] < 1:
                    raise CommandError('An audited PDF page count is required.')
                seen_hashes.add(checksum)
                files.append((volume, path))
            if not files:
                raise CommandError('A readable PDF is required.')
            subjects = list(Category.objects.filter(slug__in=row.get('subjects', [])))
            if len(subjects) != len(set(row.get('subjects', []))):
                raise CommandError('One or more subject slugs do not exist.')
            checked.append((row, files, subjects))
        summary = {'mode': 'draft-import' if options['apply_drafts'] else 'dry-run',
                   'books': len(checked), 'pdf_files': sum(len(f) for _, f, _ in checked),
                   'bytes': sum(path.stat().st_size for _, files, _ in checked for _, path in files),
                   'published': 0}
        if not options['apply_drafts']:
            self.stdout.write(json.dumps(summary))
            return
        # A storage write cannot be rolled back by SQL. Only remove new UUID keys
        # owned by this operation if the database transaction fails.
        created_files = []
        try:
            with transaction.atomic():
                for row, files, subjects in checked:
                    author, _ = Author.objects.get_or_create(name_ar=row['author_ar'])
                    book = Book.objects.create(title_ar=row['title_ar'], title_en=row.get('title_en', ''),
                                               slug=row['slug'], author=author, status=Book.Status.DRAFT,
                                               description=row.get('description_ar', ''), cover_url=row.get('cover_url', ''))
                    book.categories.set(subjects)
                    provenance = row['rights_note'] + '\nCover: ' + row.get('cover_provenance', 'not supplied')
                    provenance += '\nPDF audit: ' + '; '.join(f"volume {v['number']}: {v['page_count']} PDF pages; SHA-256 {v['sha256']}" for v, _ in files)
                    edition = Edition.objects.create(book=book, name=row['edition'], publisher=row.get('publisher', ''),
                                                     editor=row.get('editor', ''), year=row.get('year', ''),
                                                     source_url=row['source_url'], rights_note=provenance, verified=False)
                    for volume, path in files:
                        obj = Volume.objects.create(edition=edition, number=volume['number'], title=volume.get('title', ''))
                        with path.open('rb') as stream:
                            obj.pdf_file.save(uuid.uuid4().hex + '.pdf', File(stream), save=False)
                        created_files.append(obj.pdf_file.name)
                        obj.save()
        except Exception:
            for key in created_files:
                default_storage.delete(key)
            raise
        self.stdout.write(json.dumps(summary))
