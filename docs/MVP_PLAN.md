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

**Non-functional:** Khmer and English content and interface; mobile first; usable on slow connections; WCAG 2.1 AA as the accessibility target; only legally distributable material.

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
| `resources` | id, slug (unique), title, description, author, year (of the material, used to group the library), language (`km`, `en`, `bilingual`), category_id, subject_id, source_id, license_id, source_url, attribution, status (`draft`, `published`, `unpublished`), download_count, created_by, published_by, published_at, created_at, updated_at |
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

**Library filtering** (as built in the frontend; BE-10 must match): choices within one filter widen the result, different filters narrow it, and filtering by `km` or `en` also returns `bilingual` resources. Results are grouped by the material's year, latest first; `year` is a filter, and `sort` orders within a year.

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

Delivery is **feature-driven**: each slice ships backend and frontend together and ends with something that can be shown. The one exception is Slice 1, which builds the interface on sample data to settle the design early. See the [frontend plan](FRONTEND_PLAN.md).

| Slice | Outcome | Backend | Frontend | Points | Sprints |
|---|---|---|---|---|---|
| Done | One-command start, migrations | BE-1, BE-2 | | 6 | |
| 0 (done) | Authentication is safe and an admin exists | BE-3, BE-4, BE-5 | | 7 | |
| 1 | The product can be seen and an admin can sign in | | FE-1, FE-2 | 29 | about 4 |
| 2 | Students browse real resources | BE-6, BE-7, BE-10, BE-15 | FE-13 | 29 | about 4 |
| 3 | Students read and download PDFs | BE-8, BE-9, BE-11 | FE-14 | 23 | about 3 |
| 4 | Safe to launch | BE-12, BE-13, BE-14 | FE-10, FE-11, FE-12 | 21 | 3 |

**Estimate:** 94 points remain, after Slice 0, FE-1.1 and FE-1.2. At an assumed 7 points per 2-week sprint that is about 14 sprints, or 28 weeks. This is a planning guess until two or three sprints give a real velocity.

**Admin screens:** sign-in and the dashboard layout are in FE-2, and sign-in needs BE-4. Content management screens (FE-3 to FE-6) stay deferred, and content is loaded with an import script (BE-15).

**Working rhythm:** 2-week sprints, one short self-review and planning session, no standups. Keep one story in progress at a time. Pull only what fits the hours available.

### Content standard (founder, starts now)

- Record the source, license and proof of permission for every file before upload.
- Do not publish anything whose redistribution right is unclear.
- Check that the file is readable, complete and correctly labelled for language and level.

**Launch criteria (proposed):** at least 50 licensed resources in both languages, a restore tested, and no open high-severity security issue.

**After the MVP:** better search, EPUB, student accounts and bookmarks, then scholarship discovery.

## 9. Sprint backlog

### Done

| ID | Story | Pts |
|---|---|---|
| BE-1 | Start the stack with one command | 3 |
| BE-2 | Manage the schema with migrations | 3 |

### Slice 0 (done)

Verified on `main` at `9f817fb`: 27 integration tests, the migration checks and lint pass, and on a fresh stack an admin can be created and sign in while registration returns 403.

| ID | Story | Pts | Acceptance criteria, all met |
|---|---|---|---|
| BE-3 | Safer authentication dependencies | 3 | New hashing and JWT libraries; no start without `SECRET_KEY`; integration tests against PostgreSQL for register, login and invalid token; registration 500 explained and covered |
| BE-4 | Admin creation | 2 | Command creates an admin; `require_admin` returns 403 to others; registration off by default |
| BE-5 | Every change is tested | 2 | CI runs tests and lint on pull requests that change the code (path-filtered; documentation-only changes run none) |

The definition of done also asks for deployment to a test environment. None exists yet, so nothing has been deployed; BE-13 covers it.

### Slice 1 (delivered, not closed)

| ID | Story | Pts | State |
|---|---|---|---|
| FE-1.1 | Scaffold, compose service, CI | 3 | Merged |
| FE-1.2 | Design tokens and components | 5 | Merged |
| FE-1.3 | Khmer and English localization and layout | 3 | Merged |
| FE-1.4 | Homepage | 3 | Merged |
| FE-1.5 | Library on mock data | 5 | Merged |
| FE-2.1 | Resource detail page | 5 | Merged |
| FE-2.2 | Admin sign-in and dashboard layout | 5 | Merged |

**Closure review, on `main` at `a5f8fdd`:**

| Check | Result |
|---|---|
| Pull requests | #13 to #17 merged; no unpushed work |
| Frontend | Lint, type check, build, 46 unit tests and 52 browser tests pass (Node 26 locally; CI uses Node 24) |
| Backend | Lint, 27 integration tests and the migration checks pass |
| JavaScript per page | 144 to 150 KB compressed on home, library, detail and sign-in (target under 170 KB). Dashboard not measured |
| Dependencies | `npm audit`: none. `pip-audit`: see known issues |

**Not met, so the slice stays open:**

| Item | State |
|---|---|
| Manual keyboard pass | Not confirmed |
| Khmer checked on a real phone | Not confirmed |
| Reviewed (definition of done) | No review is recorded on the pull requests |
| Deployed to a test environment (definition of done) | No environment exists (BE-13) |

**Time.** All Slice 1 commits are dated 2026-12-25. From the FE-1 proposal (11:45) to the last merge (17:58, UTC+7) is 6 h 13 min of elapsed time. It includes Slice 0 work and breaks, and the work was AI-assisted. Hands-on hours were not recorded, so this is not a velocity.

See the [frontend plan](FRONTEND_PLAN.md) for FE-1 acceptance criteria, and the [proposed Slice 2 plan](SLICE_2_PLAN.md).

### Known issues

| Issue | State |
|---|---|
| Login has no rate limit (section 7) | **Open, priority 1.** Needed before the first deployment. Admin sign-ins reach the API from the web server's address, so limiting by client address needs the web server to pass it on |
| Signing out removes the cookie but cannot revoke the token, which stays valid for up to 30 minutes | **Accepted for the MVP** |
| `POST /auth/register` returned HTTP 500 on a fresh install | **Resolved in BE-3.** `bcrypt` 5 rejects passwords over 72 bytes, and `passlib` 1.7.4 hashes such a password as a self-test on first use. `passlib` was replaced, and integration tests cover registration and login |
| `pip-audit` reports vulnerabilities in the pinned `starlette` (through FastAPI), `python-multipart` and `python-dotenv` | **Open, priority 2.** 15 advisories at the closure review. Upgrade before the first deployment, and before uploads (BE-8) use `python-multipart` |
| The login response is faster for an unknown email than for a wrong password, which reveals which accounts exist | **Open.** Proposed to fix with the rate limit |

### Slices 2 to 4 (refine before planning)

| Slice | ID | Story | Pts |
|---|---|---|---|
| 2 | BE-6 | Lookup data | 5 |
| 2 | BE-7 | Resource drafts and metadata | 8 |
| 2 | BE-15 | Import script | 5 |
| 2 | BE-10 | Public list, search, filters | 8 |
| 2 | FE-13 | Connect library to the API | 3 |
| 3 | BE-8 | Storage and upload | 8 |
| 3 | BE-9 | Publish and unpublish rules | 5 |
| 3 | BE-11 | Details, read, download | 5 |
| 3 | FE-14 | Reader and download | 5 |
| 4 | BE-12 | Rate limits and security tests | 3 |
| 4 | BE-13 | Deployment and monitoring | 5 |
| 4 | BE-14 | Backup and restore | 3 |
| 4 | FE-10 | Accessibility and mobile fixes | 5 |
| 4 | FE-11 | Khmer translation review by the project owner: all interface text, subject, category and level names. Required before launch, not yet done | 2 |
| 4 | FE-12 | Takedown and about pages | 3 |

### Definition of done

Reviewed, tests passing in CI, migration included, API docs accurate, checked on a phone-sized screen for UI work, deployed to a test environment.

## Main risks

| Risk | Mitigation |
|---|---|
| Too little licensed content | Owner (D6) starts permission requests now |
| Poor Khmer search | Test with real titles in Slice 2, earlier if samples exist |
| Large files on slow networks | Show file size, compress PDFs before upload, load pages progressively |
| Only one developer | Confirm hours (D5) before committing dates; cut scope rather than quality |
| One person holds all content knowledge | Keep permissions and the content standard written down and shared |
