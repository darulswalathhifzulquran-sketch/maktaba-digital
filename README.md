# Maktaba Digital

Next.js website with a Django API/Admin, PostgreSQL and persistent PDF storage.
Docker is optional. Existing Docker Compose development remains supported.

## Live deployment and reading features

- Website: https://maktaba-digital.onrender.com
- Reading rooms: https://maktaba-digital.onrender.com/reading-rooms
- Backend Admin: https://maktaba-digital-api.onrender.com/admin/

The existing deployment uses two Render Free web services, with a separate Neon
PostgreSQL database and private PDF bucket. Both services share the workspace's
free usage allowances; inactive services can sleep. Render service environment
variables are the active deployment configuration. No credentials belong in Git.

The PDF reader supports page navigation, page jump, fit-to-width zoom, fullscreen,
paper/sepia/night appearance, bookmarks and per-page notes. Progress and annotations
are saved in this browser's local storage; they are not synchronized across devices.
Reading rooms group published PDFs by subject. Catalogue search finds titles and
authors. Scanned PDF text is not indexed and imported editions are not automatically
marked as editorially verified.

The operator import endpoint is disabled unless `MAKTABA_IMPORT_KEY` is configured
on the backend. It checks a bearer key, PDF signature and size, and deduplicates
imports by file SHA-256. Clear the key when the one-time import is finished.
Routine additions can continue through Django Admin. Existing Admin credentials are
unchanged. PDF byte-range streaming avoids downloading an entire large book before
opening a requested section.

## Free hosting setup

No existing Supabase project is used or modified. This configuration creates
**only a Free Render web service**, with no paid disk or Render database.
Use a new, separate **Neon Free** project in **Singapore (`aws-ap-southeast-1`)**
for PostgreSQL and S3-compatible PDF storage. Select Free, not Launch or Scale.
Neon's current Free plan includes limited database, object storage, compute and
transfer allowances; review https://neon.com/pricing for current quotas.

1. In https://console.neon.tech create a separate project named `maktaba-digital`
   on Free in Singapore. Copy its pooled PostgreSQL connection string.
2. In that project's **Connect → Storage**, copy the four S3 parameters. If it
   needs a credential, create one on this project's branch with `storage:read`
   and `storage:write`. Never use another project's credentials. The backend
   creates its private `maktaba-pdfs` bucket on first start.
3. [Deploy the Free backend to Render](https://render.com/deploy?repo=https://github.com/darulswalathhifzulquran-sketch/maktaba-digital).
   The Blueprint prompts for these four values; put them directly in Render:

   | Render ENV | Neon value |
   | --- | --- |
   | `DATABASE_URL` | Pooled database connection string (keep `sslmode=require`) |
   | `AWS_ENDPOINT_URL_S3` | Storage endpoint |
   | `AWS_ACCESS_KEY_ID` | Storage Access Key ID |
   | `AWS_SECRET_ACCESS_KEY` | Storage Secret Access Key |

   `AWS_REGION=ap-southeast-1` is preconfigured for Singapore. All credentials
   belong only in backend environment variables, never in Git or `NEXT_PUBLIC_`.
   If the provider asks for an upgrade or a payment method, stop: this setup is
   intended to stay on the Free plans without adding billing details.
4. When the backend is live, open its `/admin/`. Username: `admin`. The initial
   random password is generated in Render's `DJANGO_SUPERUSER_PASSWORD` ENV:
   reveal it privately in the dashboard. It is never printed in application logs.
   No paid hosting Shell is needed. On restart, existing administrators/passwords
   are left unchanged. After saving the password, the bootstrap password ENV can
   be removed if desired.

On first start the service runs committed migrations, checks/creates its private
PDF bucket and creates the first administrator. Local SQLite/filesystem mode and
Docker development remain available. OCR is optional: install
`backend/requirements-ocr.txt` if needed; the Dockerfile still includes it.

**Free hosting limits:** Render sleeps after 15 idle minutes and can take about
one minute to wake. Its free compute hours, build minutes and transfer quotas are
limited. Neon also has usage limits; this is a small-library/hobby setup, not an
unlimited always-on service. No PDF or database is kept on Render's temporary disk.
Keep your own database/PDF backups. The deployment configuration alone does not provision cloud resources.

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
records and copy its media files to the private object-storage bucket, retaining relative paths.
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
