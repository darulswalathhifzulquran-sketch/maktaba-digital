# Maktaba Digital

Next.js website with a Django API/Admin, PostgreSQL and persistent PDF storage.
Docker is optional. Existing Docker Compose development remains supported.

## Deploy the backend

[Deploy backend and database to Render](https://render.com/deploy?repo=https://github.com/darulswalathhifzulquran-sketch/maktaba-digital)

The root `render.yaml` creates a Python web service, PostgreSQL database and 1 GB
PDF disk in Singapore. These are **paid resources**: review the charges in Render
before approving creation. Database credentials and the Django secret are wired
automatically; the external hostname is detected automatically. Migrations run
before deploy, and Django Admin static files are collected at build time.

After it is live, open the service's Shell and run:

```bash
python manage.py createsuperuser
```

Keep the backend URL. `/api/v1/health/` should return `{"status":"ok","service":"maktaba-api"}`.

## Deploy the website to Vercel

Import this existing repository (do not clone it as a template). Select:

| Setting | Value |
| --- | --- |
| Framework | Next.js |
| Root Directory | `imported/MAKTABA_DIGITAL_Starter_v0.1/maktaba-digital/web` |
| Install / Build | Defaults from `vercel.json`: `npm ci` / `npm run build` |
| Output Directory | Next.js default |
| Environment variable | `NEXT_PUBLIC_API_URL=https://YOUR-BACKEND-HOST/api/v1` |

Use the actual Render hostname, with HTTPS and no trailing slash. Apply the ENV
to Production (and Preview if previews should use the same public library).
Redeploy after changing it. No database password or Django secret belongs in the
frontend project. Server-rendered pages call Django directly; public PDF requests
use an external rewrite before the local Function fallback. Private Admin PDF
access still requires authentication and is not exposed by the public rewrite.

Public catalogue pages use server-side requests, so no extra CORS setting is
needed for those pages or the same-origin PDF reader. If adding browser-to-API
requests later, set `CORS_ALLOWED_ORIGINS` to the exact website origin on Render.
Manage staff accounts/uploads from the backend `/admin/`. A login on the Render
domain does not share cookies with the Vercel domain: use the backend Admin's PDF
preview links for staff previews across those separate domains.

## Existing books and PDFs

Deployment creates an empty database. GitHub deliberately excludes database dumps
and uploaded media. To preserve an existing collection, migrate the database
records and copy its media files to the backend disk, retaining relative paths.
Do not publish private backups or credentials in Git. The OCR worker is not
deployed by this PDF-only setup; existing extraction code is left available.

## Local development without Docker (Windows PowerShell)

From `imported/MAKTABA_DIGITAL_Starter_v0.1/maktaba-digital/backend`:

```powershell
py -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
Copy-Item .env.example .env
.\.venv\Scripts\python.exe manage.py migrate
.\.venv\Scripts\python.exe manage.py createsuperuser
.\.venv\Scripts\python.exe manage.py runserver
```

From `web` in another terminal:

```powershell
Copy-Item .env.example .env.local
npm ci
npm run dev
```

Open http://localhost:3000 and http://localhost:8000/admin/.
Local SQLite requires no separate database server. Existing shell variables take
precedence over `.env`; remove an old Docker `DATABASE_URL` if it is still set.
