# MAKTABA DIGITAL — Engineering Architecture (v0.1)

## Product modules
1. Identity & roles: reader, editor, verifier, administrator.
2. Catalog: subjects, scholars, works, editions and rights metadata.
3. Reader: edition-specific Arabic pages, volumes, chapters and citations.
4. Arabic retrieval: exact and normalized text now; proper semantic and morphological search later.
5. Study workspace: bookmarks and private notes APIs; highlight ranges and UI are future work.
6. Ingestion: JSON draft importer now; permissions, provenance and scholarly verification before publication.
7. Mobile: Flutter catalog / basic reader now; offline downloads and sync planned.
8. Operations: editorial audit logs, search indexing, analytics, caching, object storage and observability planned.
9. AI: optional later, source-grounded citations and a review process; no fabricated sources.

## Relationships
```mermaid
erDiagram
 AUTHOR ||--o{ BOOK : writes
 BOOK }o--o{ CATEGORY : classified
 BOOK ||--o{ EDITION : editions
 EDITION ||--o{ VOLUME : contains
 VOLUME ||--o{ CHAPTER : contains
 VOLUME ||--o{ PAGE : contains
 CHAPTER o|--o{ PAGE : groups
 USER ||--o{ BOOKMARK : saves
 PAGE ||--o{ BOOKMARK : references
 USER ||--o{ NOTE : writes
 PAGE ||--o{ NOTE : references
```

## Web screens
- Home: Arabic search, curated collection/subjects, new verified books.
- Catalog: books listing and author/category filters (filtering needs API expansion).
- Book detail: title, author and verified editions.
- Reader: page and edition context, RTL text and pagination.
- Search: matching passages and filters (metadata enrichment planned).
- Personal desk: bookmarks, highlights, notes and collections (API for bookmarks/notes currently).
- Admin: Django Admin editorial records; later dedicated editorial UI.

## Mobile screens
- Home/library listings, book detail, Arabic reader.
- Planned: search, saved, notes, downloads, account/profile.

## Security/design gates before public deployment
- Production-ready infrastructure is **NOT** complete. Dev compose uses Django runserver and development Meilisearch settings.
- Generate and commit migrations; apply release check `manage.py check --deploy`.
- Deploy gunicorn behind reverse proxy with HTTPS, configure real secrets and origin restrictions.
- Build authentication with session CSRF or mobile token flow; never expose admin endpoints publicly without protection.
- Implement SSO/OIDC or hardened access-token + refresh design for mobile.
- Fix production search for scale (Meilisearch index worker), use durable queues for ingestion.
- Verify legal rights/provenance for every digital edition; run editorial approval and log publication.
- Add restore-tested backups, app metrics, alerts, idempotent ingest, virus scanning, content limits.
- License review, Arabic QA and pagination QA; no bulk scraping or unlawful copying.
- Add CI tests, dependency audits, E2E tests, load tests, threat modeling, accessibility review.

## Roadmap milestones
M0: current source scaffold and smoke tests.
M1: migrations, admin/identity hardening, book import validation, licensed sample data.
M2: catalog + reliable reader + citations + search indexing.
M3: mobile authentication, personal notes, offline reading and sync.
M4: editor review workflow + public deployment, backups, monitoring.
M5: scholarly verified AI retrieval and advanced comparison.
