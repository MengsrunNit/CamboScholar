# FE-1: Frontend Foundation

**Status:** Approved. FE-1.1 and FE-1.2 are merged; see the [backlog](MVP_PLAN.md#9-sprint-backlog) for progress.

**Goal:** a visitor on a phone can open CamboScholar, understand what it is, and search a library of sample resources in English or Khmer.

**Depends on:** nothing in the backend. It runs on mock data.

## 1. Scope

| In FE-1 | Later |
|---|---|
| Next.js, TypeScript, Tailwind CSS | Resource detail page (FE-2) |
| Visual identity and design system | Admin sign-in (FE-2, needs BE-4) |
| Khmer and English interface | Admin dashboard layout (FE-2) |
| Homepage | Real resource API (Slice 2) |
| Resource library on mock data | Reading and downloading (Slice 3) |
| Reusable components | Dark mode, student accounts |

In FE-1, resource cards show information but do not link anywhere. FE-2 adds the detail page and the links.

## 2. Visual identity

**Idea: a calm, open library.** The material stands out; the interface stays quiet. Free and open to everyone, with no sign-up prompts.

- **Name:** "CamboScholar" as a text wordmark in semibold indigo. No logo.
- **Voice:** plain and direct. "Free to read. No account needed."
- **Imagery:** no large photos. Each resource gets a generated cover: a subject colour, the title and the language.

### Colour

| Token | Value | Use | Contrast |
|---|---|---|---|
| `primary` | `#1E3A6E` | Buttons, links, header | 10.5:1 on background |
| `primary-hover` | `#162C55` | Hover and pressed | 13.8:1 with white |
| `primary-tint` | `#E8EDF7` | Selected filters, badges | 9.5:1 with primary text |
| `accent` | `#E0A526` | Small highlights | Decoration or fill with dark text only; 2.1:1 on background, so never text or meaningful lines |
| `background` | `#FAF8F3` | Page | |
| `surface` | `#FFFFFF` | Cards, inputs | |
| `text` | `#1F2430` | Body | 14.6:1 |
| `text-muted` | `#5A6172` | Secondary | 5.8:1 |
| `border-control` | `#7C8294` | Input outlines | 3.6:1, above the 3:1 minimum for controls |
| `danger` | `#B3261E` | Errors | 6.2:1 |

### Type and space

- Noto Sans and Noto Sans Khmer, self-hosted through `next/font`.
- Sizes: 14, 16, 18, 22, 28, 36 px. Body is 16 px; 14 px only for metadata.
- Line height 1.5 for English, 1.75 for Khmer (`:lang(km)`). No letter-spacing, all-capitals or italics on Khmer.
- Spacing on a 4 px scale. Corner radius 8 px for controls, 12 px for cards. Borders rather than heavy shadows.

## 3. Page design

Mobile first from 360 px. Breakpoints: 640 and 1024 px.

**Home, `/[locale]`**

```
Phone                        Desktop
┌──────────────────────┐     ┌──────────────────────────────────────────┐
│ CamboScholar    EN ☰ │     │ CamboScholar     Library        EN | ខ្មែរ │
├──────────────────────┤     ├──────────────────────────────────────────┤
│ Free learning        │     │      Free learning for every student     │
│ for every student    │     │     [ Search books, notes…    ][Search]  │
│ [ Search…          ] │     ├──────────────────────────────────────────┤
│ [      Search      ] │     │ Subjects   [Math][Science][Khmer][More]  │
│ Subjects             │     │ Levels     [Primary][Secondary][High]    │
│ [Math]    [Science]  │     ├──────────────────────────────────────────┤
│ Education level      │     │ Recently added                           │
│ [Primary] [Secondary]│     │ [card]   [card]   [card]                 │
│ Recently added       │     ├──────────────────────────────────────────┤
│ [ card             ] │     │ Footer: mission, sources and licences    │
└──────────────────────┘     └──────────────────────────────────────────┘
```

**Library, `/[locale]/resources`**

```
Phone                        Desktop
┌──────────────────────┐     ┌────────────┬─────────────────────────────┐
│ [ Search…          ] │     │ Filters    │ [ Search…          ][Search]│
│ [Filters (2)] [Sort] │     │ Subject    │ 24 results        Sort [▾]  │
│ 24 results           │     │ Category   │ [card]  [card]  [card]      │
│ [ card             ] │     │ Language   │ [card]  [card]  [card]      │
│ [ card             ] │     │ Level      │                             │
│ [ ‹ 1 2 3 › ]        │     │ Clear all  │        ‹ 1 2 3 ›            │
└──────────────────────┘     └────────────┴─────────────────────────────┘
```

There is no route-level loading screen: it makes the server hide results until JavaScript runs. Add a pending state inside the page when the API arrives.

Filters are hidden until the reader presses "Filters", on every screen size, and open above the results. This replaces the desktop sidebar in the sketch. The library also has a loading state, an error state and an empty state that offers "Clear filters".

## 4. Architecture

- Next.js App Router in `frontend/`, TypeScript strict mode, Tailwind with design tokens defined in `@theme`.
- Server components by default. Client components only for menus and the filter panel.
- Search, filters, sort and page live in the URL through a plain `GET` form, so they work before JavaScript loads and results can be shared.
- Pages read resources through a `ResourceRepository` interface. FE-1 has a mock implementation; Slice 2 adds the API one.

```mermaid
flowchart LR
    B[Browser] --> P[Pages: server components]
    P --> R[ResourceRepository]
    R --> M[Mock data]
    R -. Slice 2 .-> A[FastAPI]
```

### Localization

- Routes under `/km` and `/en`. `/` redirects using the saved choice, otherwise English.
- Typed dictionaries without a library. A key missing in Khmer fails the type check.
- Numbers and dates use `Intl`.
- A resource title stays in its own language, marked with `lang`.
- Search normalizes text to NFC and removes zero-width spaces, matching the backend plan.
- English is the default until a native speaker has reviewed the Khmer text.

### Folders

```
frontend/src/
  app/[locale]/        layout, home, resources
  features/resources/  types, repository, mock data, ResourceCard, filters
  features/home/       hero, subject and level shortcuts
  components/ui/       generic components
  components/layout/   Header, Footer, LanguageSwitcher
  i18n/                config, en, km
  lib/                 small helpers
```

Features do not import from each other, with one exception: `home` uses the public components of `resources`.

### Components

| Component | Variants and states |
|---|---|
| `Button` | primary, secondary, text; hover, focus, disabled |
| `TextInput`, `SearchInput`, `Select` | label, focus, error |
| `CheckboxGroup` | filter options |
| `Card`, `Badge`, `Chip` | default, selected |
| `FilterPanel` | sidebar, mobile drawer with focus handling |
| `Pagination` | current, disabled ends |
| `EmptyState`, `ErrorState`, `Skeleton` | |

Components are built when a page needs them. A development-only `/[locale]/styleguide` page shows them all.

### Mock data

About 30 clearly fictional records, in both languages, with fields matching the database design: slug, title, description, author, language, category, subject, levels, licence, file size, published date. Titles imply no real publisher, licence or partnership. Pages show a "Sample data" notice.

### Dependencies

`next`, `react`, `react-dom`, `typescript`, `tailwindcss`, `eslint`, `vitest`, `@playwright/test`, `@axe-core/playwright`. No component, state, form, data-fetching or localization library. Versions are pinned at scaffold time. Node 20.9 or later is required.

## 5. Implementation plan and acceptance criteria

One branch and pull request per step, each based on `main` after the previous one is merged.

| Step | Work | Pts | Accepted when |
|---|---|---|---|
| FE-1.1 | Scaffold, compose service, CI | 3 | `docker compose up` serves the web app; type check, lint, tests and build pass in CI; README updated |
| FE-1.2 | Design tokens and components | 5 | Tokens defined once; component states visible in the styleguide; keyboard usable; no sideways scroll at 360 px |
| FE-1.3 | Localization and layout | 3 | `/km` and `/en` work; switching keeps the page and filters; `html lang` correct; missing keys fail the build |
| FE-1.4 | Homepage | 3 | Both languages; search opens the library with the query; subject and level shortcuts apply filters |
| FE-1.5 | Library on mock data | 5 | Search and combined filters work; state in the URL survives reload and back; pagination; empty, loading and error states; filtering has unit tests |

**Total:** 19 points, about 3 sprints of frontend time at 7 points a sprint.

**Done for FE-1 as a whole:** no serious automated accessibility issues; a manual keyboard pass; Khmer checked on a real phone; browser test for search and filtering; initial JavaScript per page measured, target under 170 KB compressed; not deployed publicly while the data is mock.

## 6. Working alongside the backend

One developer means "in parallel" is alternating, not extra capacity. Suggested order, one story at a time:

1. Review and merge BE-3
2. FE-1.1 and FE-1.2
3. BE-4 (admin creation)
4. FE-1.3 to FE-1.5
5. BE-5 (CI for the backend)
6. FE-2: detail page, admin sign-in, dashboard layout

## 7. Decisions

| Topic | Decision |
|---|---|
| Language | Khmer and English from FE-1 |
| Identity | Plain text wordmark, no logo; palette as above |
| Detail page | FE-2 |

**Khmer review:** by the project owner, before launch.
