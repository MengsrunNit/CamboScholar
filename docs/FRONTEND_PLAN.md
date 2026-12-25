# CamboScholar: Frontend Foundation Proposal

**Status:** Proposal awaiting approval. No frontend code exists.

**Starts after:** BE-3 is reviewed, and BE-4 (admin creation) is done. Without BE-4 there is no admin to sign in.

## 1. Architecture

- Next.js (App Router), TypeScript in strict mode, Tailwind CSS, in a new `frontend/` folder.
- Server components by default. Client components only where the browser is needed.
- Public pages are server-rendered. Search and filters live in the URL, so results can be shared and work before JavaScript loads.
- Data access sits behind one interface per feature, so mock data can be swapped for the API without changing pages.

```mermaid
flowchart LR
    B[Browser] --> N[Next.js server]
    N --> M[Mock data: resources]
    N -->|login and me| A[FastAPI]
    A --> D[(PostgreSQL)]
```

### Admin sign-in

1. The login form posts to a Next.js server action.
2. The server calls `POST /api/v1/auth/login`, then `GET /api/v1/auth/me`.
3. If the role is `admin`, the token is stored in an `HttpOnly`, `Secure` (in production), `SameSite=Lax` cookie. Otherwise sign-in is refused.
4. Every admin page and server action checks the session on the server. A redirect in `proxy.ts` is a convenience, not the security boundary.
5. Sign-out deletes the cookie.

The token never reaches browser JavaScript. Limits: there is no refresh token, so the admin signs in again after 30 minutes, and a copied token stays valid until it expires. Because the API sees the Next.js server's address, BE-12 rate limiting must receive the real client address from that trusted server.

### Dependencies

| Package | Why |
|---|---|
| `next`, `react`, `react-dom` | Framework |
| `typescript`, `tailwindcss`, `eslint` | Types, styling, lint |
| `vitest` | Unit tests for filtering, localization and session logic |
| `@playwright/test`, `@axe-core/playwright` | Browser tests for sign-in and key pages; automated accessibility checks |

Not included: component library, state manager, data-fetching library, form library, localization library. Add one only when a concrete need appears.

Exact versions are pinned at scaffold time. Next.js 16 needs Node 20.9 or later; use a current LTS release and record it in `.nvmrc`.

## 2. Page structure

| Route | Page | Contents |
|---|---|---|
| `/` | Redirect | To the preferred language, Khmer by default |
| `/[locale]` | Home | Purpose, search box, subjects, education levels, recent resources |
| `/[locale]/resources` | Library | Search, filters (subject, category, language, level), sort, results, pagination, empty state |
| `/[locale]/resources/[slug]` | Resource detail | Title, description, author, level, language, source, license, attribution, file size; Read and Download disabled until Slice 3 |
| `/[locale]/admin/login` | Admin sign-in | Email, password, error states |
| `/[locale]/admin` | Dashboard | Sidebar or mobile menu, signed-in admin, sign-out, placeholder panels |

`locale` is `km` or `en`. Also: not-found, loading and error states. Admin pages are not indexed by search engines.

## 3. Design direction: a calm library

The interface should feel trustworthy and quiet, so that the material stands out. Khmer is designed first, not adapted from English.

| Element | Proposal |
|---|---|
| Primary | Deep indigo `#1E3A6E` |
| Accent | Warm gold `#E0A526`, used sparingly, with dark text |
| Background, text, muted text | `#FAF8F3`, `#1F2430`, `#5A6172` |
| Contrast | Checked text pairs range from 5.8:1 to 14.6:1, above the 4.5:1 WCAG AA minimum |
| Fonts | Noto Sans Khmer and Noto Sans, self-hosted through `next/font` |
| Type | 16 px minimum body; taller line height for Khmer (about 1.7); no letter-spacing or all-capitals on Khmer |
| Layout | Mobile first from 360 px; single column to a 3-column grid; touch targets at least 44 px |
| Imagery | No large photos; covers are generated from title and subject |
| Brand | Text wordmark until a logo exists |

Light theme only for the MVP.

## 4. Localization

- `[locale]` route segment, with typed dictionaries for `km` and `en`. A missing key fails the type check.
- Numbers and dates use the built-in `Intl` APIs.
- Interface text is translated. A resource's title and description stay in their own language, marked with `lang`.
- Draft Khmer strings need review by a native speaker before launch.

## 5. Component organization

```
frontend/src/
  app/[locale]/
    (public)/            home, resources, resources/[slug]
    admin/login/
    admin/(dashboard)/   layout with session check
  features/
    resources/           components, types, repository interface, mock data
    auth/                login form, server actions, session
  components/
    ui/                  Button, Input, Select, Card, Badge, Pagination
    layout/              Header, Footer, LanguageSwitcher, AdminShell
  i18n/                  config, dictionaries
  lib/                   API client, environment
```

Features may use `components/`, `i18n/` and `lib/`, but do not import from each other. A component moves to `components/ui` only when a second feature needs it.

Resource types follow the fields in section 4 of the MVP plan. Mock records are clearly fictional and imply no licence or partnership.

## 6. Stories and acceptance criteria

| ID | Story | Pts | Acceptance criteria |
|---|---|---|---|
| FND-1 | Scaffold | 3 | `docker compose up` serves the web app and API; type check, lint, unit tests and build pass in CI; README updated |
| FND-2 | Design system | 5 | Tokens in one place; UI components have hover, focus, disabled and error states; usable by keyboard; no sideways scroll at 360 px |
| FND-3 | Localization | 3 | `/km` and `/en` work; switching keeps the current page and filters; `html lang` is correct; missing keys fail the build |
| FND-4 | Home | 3 | Both languages; search goes to the library with the query; subject and level links apply filters |
| FND-5 | Library | 5 | Search and combined filters work on mock data; state is in the URL; reload and back keep it; empty state; unit tests for filtering |
| FND-6 | Resource detail | 3 | Shows all listed fields; unknown slug gives 404; page title and description set; disabled actions explain why |
| FND-7 | Admin sign-in | 5 | Admin can sign in and out; wrong password and non-admin are refused; signed-out and expired sessions redirect; cookie is `HttpOnly`; no token in browser storage; browser test against the real API |
| FND-8 | Dashboard layout | 2 | Navigation works on phone and desktop; only admins reach it; unfinished areas are marked, with no fake figures |

**Total:** 29 points, about 4 sprints at 7 points each.

**For the whole slice:** automated accessibility checks show no serious issues on each page; a manual keyboard pass is done; Khmer text is checked on a real phone; initial JavaScript per public page is measured and recorded, with a target under 170 KB compressed; a sample-data notice is visible, and nothing is deployed publicly while the data is mock.

## 7. Not in this slice

Real catalogue API, file reading and download, upload and content management screens, student accounts, dark mode, favourites, analytics, scholarship features.

## 8. Decisions needed

1. Is Khmer the default language?
2. Does the calm library direction and palette feel right? Is there an existing logo or brand colour?
3. Who reviews the Khmer text?
