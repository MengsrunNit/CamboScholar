# CamboScholar: MVP Plan

**Status:** Draft for review. Nothing here is implemented.

## 0. Decisions

| # | Topic | Decision | Notes |
|---|---|---|---|
| D1 | Database | PostgreSQL | Its full-text search does not segment Khmer. See section 4 |
| D2 | Web UI | Next.js with TypeScript | Server-rendered public pages |
| D3 | Registration | Public registration disabled | Admins are created by command line |
| D4 | Storage | Cloudflare R2 | No egress fees; storage and requests are still billed beyond the free tier |
| D5 | Team | One developer | **Open:** hours a week |
| D6 | Content | Founder-led | No outside contributions until quality and licensing standards exist |

## 1. Product requirements

**Goal:** a centralized digital library where students find, read and download educational resources for free.

**Users:** students (anonymous) and administrators (signed in).

| ID | Requirement |
|---|---|
| FR1 | Anyone can browse published resources without signing in |
| FR2 | Anyone can search by keyword and filter by subject, category, language and education level |
| FR3 | Anyone can view a resource's details, including source, license, attribution and file size |
| FR4 | Anyone can read a PDF online |
| FR5 | Anyone can download a freely available file |
| FR6 | Admins can upload files and create and edit metadata |
| FR7 | Admins can manage categories, subjects, sources and licenses |
| FR8 | Admins can publish and unpublish resources |

**Non-functional:** Khmer and English content; mobile first; usable on slow connections; WCAG 2.1 AA as the accessibility target; only legally distributable material.

**Publish rule:** a resource can be published only if it has a title, a file, a category, a subject, at least one education level, a language, a source and a license that permits redistribution.

## 2. MVP scope

| In | Out (later) |
|---|---|
| PDF upload, reading and download | EPUB, DOCX, video, audio |
| Search over title, description and author | Search inside documents, OCR |
| Admin accounts created by command line | Email verification, password reset by email |
| Public catalogue and small admin UI | Favorites, history, ratings, comments |
| Download counts | Analytics dashboards |
| | Scholarship discovery, mobile apps, offline mode |

## 3. System architecture

One FastAPI application (a modular monolith), one database, one object store.

```mermaid
flowchart LR
    U[Browser] --> W[Next.js web]
    U -->|REST| A[FastAPI]
    W -->|REST| A
    A --> D[(PostgreSQL)]
    A --> S[(Object storage)]
    U -->|short-lived signed URL| S
```

No microservices, queue, cache or search engine in the MVP. Add one only when a measured problem requires it.

### What to keep and change in the current backend

| Current | Action |
|---|---|
| Layering: routes, services, schemas, models | Keep and follow for new modules |
| `User` model, login, profile, password change | Keep. Use a native UUID column |
| `get_current_user` | Keep. Add `require_admin` |
| Registration | Keep the code, disable by flag (D3) |
| Sync SQLAlchemy | Keep. Async adds complexity without a current need |
| `create_all` at startup | Replace with Alembic migrations |
| MySQL default and `pymysql` | Replace with PostgreSQL and `psycopg` |
| `passlib` | Replace with `pwdlib` or `bcrypt` |
| `python-jose` | Replace with `PyJWT` |
| Default `SECRET_KEY` | Remove. Fail at startup if unset |
| Unused refresh-token setting, empty `database.py` | Remove |
| No Dockerfile | Add |

New modules: `catalog` (resources and taxonomy), `files` (upload and delivery) and `storage` (one interface with a local-disk version for development and an S3 version for production).

## 4. Database design

```mermaid
erDiagram
    CATEGORIES ||--o{ RESOURCES : groups
    SUBJECTS ||--o{ RESOURCES : covers
    SOURCES ||--o{ RESOURCES : provides
    LICENSES ||--o{ RESOURCES : governs
    USERS ||--o{ RESOURCES : creates
    RESOURCES ||--o| RESOURCE_FILES : has
    RESOURCES ||--o{ RESOURCE_LEVELS : targets
    EDUCATION_LEVELS ||--o{ RESOURCE_LEVELS : includes
```

| Table | Main columns |
|---|---|
| `users` | existing columns |
| `resources` | id, slug (unique), title, description, author, language (`km`, `en`, `bilingual`), category_id, subject_id, source_id, license_id, source_url, attribution, status (`draft`, `published`, `unpublished`), download_count, created_by, published_by, published_at, created_at, updated_at |
| `resource_files` | id, resource_id (unique), storage_key, original_name, mime_type, size_bytes, sha256, created_at |
| `categories`, `subjects` | id, slug, name_en, name_km |
| `education_levels` | id, code, name_en, name_km, sort_order (seeded) |
| `resource_levels` | resource_id, level_id |
| `sources` | id, name, website, contact, permission_note |
| `licenses` | id, code, name, url, allows_redistribution |

- Drafts may have empty fields. The publish rule is enforced in the service layer.
- Index `status`, each foreign key used as a filter, and `published_at`.
- A category, subject, source or license that is in use cannot be deleted.
- Resources are unpublished, not deleted, so the record of what was distributed survives.

**Khmer search.** Khmer is written without spaces between words, and PostgreSQL's built-in full-text search does not segment it. Use case-insensitive substring matching (`ILIKE`) for both languages. Normalize text to NFC and remove zero-width spaces on save and on query. A sequential scan is enough for a few thousand rows. Test `pg_trgm` indexing with real Khmer text before relying on it.

## 5. File storage strategy

- Files go to a private bucket, never into the database.
- Keys are generated: `resources/{resource_id}/{file_id}.pdf`. User filenames are kept only as metadata.
- Upload goes through the API, streamed, admin only, with a 50 MB limit to start.
- Validate the PDF signature, not just the extension or declared type. Store size and SHA-256, and warn on duplicates.
- Read and download endpoints check that the resource is published, then redirect to a signed URL that expires in about 5 minutes (`inline` for reading, `attachment` for download).
- Configure bucket CORS and range requests so the PDF viewer can load pages progressively.
- Replacing a file creates a new key.
- Back up the database daily and keep a second copy of the files. Test a restore before launch.

## 6. REST API design

Base path `/api/v1`.

**Public**

| Method | Path | Purpose |
|---|---|---|
| GET | `/resources` | List and search: `q`, `subject`, `category`, `language`, `level`, `sort`, `page`, `size` (max 50) |
| GET | `/resources/{slug}` | Details |
| GET | `/resources/{slug}/read` | Redirect to inline PDF |
| GET | `/resources/{slug}/download` | Count, then redirect to attachment |
| GET | `/categories`, `/subjects`, `/education-levels` | Filter options |

**Admin** (bearer token and admin role)

| Method | Path | Purpose |
|---|---|---|
| GET, POST | `/admin/resources` | List all statuses, create draft |
| GET, PATCH | `/admin/resources/{id}` | View, edit |
| PUT | `/admin/resources/{id}/file` | Upload or replace file |
| POST | `/admin/resources/{id}/publish`, `/unpublish` | Change status |
| GET, POST, PATCH, DELETE | `/admin/categories`, `/subjects`, `/sources`, `/licenses` | Manage lookup data (item routes take `/{id}`) |

**Auth:** existing `/auth/login`, `/auth/me`, `/auth/me/password`.

**Conventions:** lists return `{items, page, size, total}`. Unpublished resources return 404 to the public. A failed publish returns 422 listing the missing fields. Duplicates and in-use deletes return 409.

## 7. Security requirements

- No default secrets. Secrets come from the environment.
- Every `/admin` route requires the admin role, enforced at router level and covered by tests.
- Rate limit login, and apply a looser limit to downloads.
- Upload checks as in section 5. Serve files with a fixed content type and `nosniff`.
- HTTPS only in production. CORS lists exact origins. API docs are off or protected in production.
- A published record must show source, license and attribution. Provide a takedown contact. Signed URLs already issued stay valid until they expire.
- Record who created and published each resource.
- Collect no student personal data. Do not log tokens or passwords.
- Scan dependencies in CI.

## 8. Development roadmap

| Sprint | Goal | BE | FE |
|---|---|---|---|
| 1 | The app starts with one command and an admin can sign in | 13 | 8 |
| 2 | Admins can manage catalogue metadata | 13 | 13 |
| 3 | Admins can upload and publish a licensed PDF | 13 | 13 |
| 4 | Students can find, read and download on a phone | 13 | 13 |
| 5 | The library is safe to launch | 11 | 13 |

The sprint numbers above are delivery slices, sized for about 13 points per track. One part-time developer will not finish one slice in 2 weeks. The total is 123 points (63 backend, 60 frontend):

| Capacity per 2-week sprint | Estimated duration |
|---|---|
| One developer, about 7 points | About 36 weeks |

These are planning guesses until two or three sprints give a real velocity.

**Scope cut (accepted):** the admin screens (FE-2 to FE-5 and the publish flow in FE-6) are deferred until someone other than the developer needs to manage content. Content is loaded with an import script, estimated roughly at 5 points. This brings the estimate to about 30 weeks. The frontend starts after the public read API works.

**Sprint 1:** BE-1 and BE-2 (6 points). Goal: the app starts with one command on a clean machine. BE-3 follows and must be done before any deployment.

**Working rhythm:** 2-week sprints, one short self-review and planning session, no standups. Keep one story in progress at a time. Pull only what fits the hours available.

### Content standard (founder, starts in Sprint 1)

- Record the source, license and proof of permission for every file before upload.
- Do not publish anything whose redistribution right is unclear.
- Check that the file is readable, complete and correctly labelled for language and level.

**Launch criteria (proposed):** at least 50 licensed resources in both languages, a restore tested, and no open high-severity security issue.

**After the MVP:** better search, EPUB, student accounts and bookmarks, then scholarship discovery.

## 9. Sprint backlog

### Sprint 1 (ready for planning)

| ID | Story | Pts | Acceptance criteria |
|---|---|---|---|
| BE-1 | As a developer, I start the stack with one command | 3 | `docker compose up` on a clean clone serves a health check; README explains setup |
| BE-2 | As a developer, I manage the schema with migrations | 3 | Alembic baseline builds PostgreSQL from empty; `create_all` removed |
| BE-3 | As a maintainer, authentication uses safe dependencies | 3 | New hashing and JWT libraries; no start without `SECRET_KEY`; integration tests against PostgreSQL for register, login and invalid token; root cause of the registration 500 confirmed and covered (see Known issues) |
| BE-4 | As an operator, I create an admin | 2 | Command creates an admin; `require_admin` returns 403 to others; registration off by default |
| BE-5 | As a team, every change is tested | 2 | CI runs tests and lint on each pull request |
| FE-1 | As a developer, I have a web app skeleton | 3 | Runs in compose; Khmer and English text render correctly |
| FE-2 | As an admin, I sign in | 5 | Sign in and out; admin pages blocked when signed out |

### Known issues

| Issue | State |
|---|---|
| `POST /auth/register` returned HTTP 500 on a fresh install | **Resolved in BE-3.** `bcrypt` 5 rejects passwords over 72 bytes, and `passlib` 1.7.4 hashes such a password as a self-test on first use. `passlib` was replaced, and integration tests cover registration and login |
| `pip-audit` reports vulnerabilities in the pinned `starlette` (through FastAPI), `python-multipart` and `python-dotenv` | **Open.** Upgrade before the first deployment |

### Later sprints (refine before planning)

| Sprint | Backend | Pts | Frontend | Pts |
|---|---|---|---|---|
| 2 | BE-6 lookup data CRUD | 5 | FE-3 lookup data screens | 5 |
| 2 | BE-7 resource drafts and metadata | 8 | FE-4 resource list and form | 8 |
| 3 | BE-8 storage and upload | 8 | FE-5 upload screen | 5 |
| 3 | BE-9 publish and unpublish rules | 5 | FE-6 publish flow; FE-7 public layout | 8 |
| 4 | BE-10 public list, search, filters | 8 | FE-8 browse and search | 8 |
| 4 | BE-11 details, read, download | 5 | FE-9 detail page and reader | 5 |
| 5 | BE-12 rate limits and security tests | 3 | FE-10 accessibility and mobile fixes | 5 |
| 5 | BE-13 deployment and monitoring | 5 | FE-11 both interface languages | 5 |
| 5 | BE-14 backup and restore | 3 | FE-12 takedown and about pages | 3 |

### Definition of done

Reviewed, tests passing in CI, migration included, API docs accurate, checked on a phone-sized screen for UI work, deployed to a test environment.

## Main risks

| Risk | Mitigation |
|---|---|
| Too little licensed content | Owner (D6) starts permission requests in Sprint 1 |
| Poor Khmer search | Test with real titles in Sprint 4, earlier if samples exist |
| Large files on slow networks | Show file size, compress PDFs before upload, load pages progressively |
| Only one developer | Confirm hours (D5) before committing dates; cut scope rather than quality |
| One person holds all content knowledge | Keep permissions and the content standard written down and shared |
