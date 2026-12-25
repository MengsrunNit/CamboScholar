# Slice 2: Sprint plan

**Status:** Proposed. Waiting for approval. Nothing here is implemented, and the [MVP plan](MVP_PLAN.md) totals are unchanged until it is approved.

**Slice outcome:** students browse real resources.

## 1. Decisions needed

| # | Question | Recommendation | Why |
|---|---|---|---|
| S1 | The publish rule requires a file, but upload is BE-8 (Slice 3). What can Slice 2 show? | Publish without a file until BE-9, which then requires it and unpublishes records with none | Keeps the order of slices. Nothing is deployed, so no reader sees a resource without a file. The alternative, BE-8 first, adds 8 points before anything is visible |
| S2 | The detail page needs `GET /resources/{slug}`, which is in BE-11 (Slice 3) | Move it into BE-10a; BE-11 drops from 5 to 3 | FE-13 cannot finish without it |
| S3 | Are admin APIs needed now? There are no admin content screens | No. Move them to a new story, BE-17, deferred | The import script (BE-15) loads all content |
| S4 | The library groups by year and marks the language of each title; neither is guaranteed by the schema | Require `year` to publish, and add `title_language` (`km` or `en`) | A `bilingual` resource does not say which language its title is in |
| S5 | BE-10 (8 points) is larger than a sprint | Split into BE-10a and BE-10b | Each can be reviewed and shown alone |

## 2. Security, ahead of Slice 2

### BE-12a: Limit sign-in attempts (3 points, priority 1)

As an administrator, I want repeated wrong passwords to be refused, so that my password cannot be guessed.

- After 5 failures for one email within 15 minutes, login returns 429 with `Retry-After`, even for the correct password.
- The limit applies the same way to an email with no account.
- A successful login clears the count.
- An unknown email costs the same password check as a known one.
- The sign-in page says to try again later, in both languages.
- Tests control the clock.

**Depends on:** nothing. **Design:** counts held in memory, which suits one API process and no new service. They reset on restart and are not shared between processes; revisit in BE-13. **Trade-off:** someone who knows the admin's email can lock them out for 15 minutes. Limiting by client address is left to BE-12b, after BE-13 fixes which proxy can be trusted.

### BE-16: Upgrade vulnerable dependencies (2 points, priority 2)

As the maintainer, I want patched packages, so that known flaws are not shipped.

- FastAPI and Starlette, `python-multipart` and `python-dotenv` are upgraded and `pip-audit` reports nothing.
- Existing tests and migration checks pass.
- CI runs `pip-audit` and `npm audit`.

**Depends on:** nothing. **Risk:** the Starlette fixes cross a major version, so this may need code changes.

## 3. Slice 2 stories

### BE-6: Lookup data (3 points, was 5)

As a student, I want consistent subjects, types and levels, so that filters are reliable.

- Migration for `categories`, `subjects`, `education_levels`, `sources`, `licenses`.
- Seeded with the slugs and English and Khmer names the frontend uses now.
- `GET /categories`, `/subjects`, `/education-levels` are public.
- A row in use cannot be deleted.

**Depends on:** nothing.

### BE-7: Resource model (5 points, was 8)

As the content owner, I want resources stored with their source and licence, so that only material I may distribute is published.

- Migration for `resources` and `resource_levels`, with the indexes in section 4 of the MVP plan.
- One service publishes a resource, and refuses it naming every missing field: title, title language, year, category, subject, level, language, source, licence that permits redistribution (see S1, S4).
- Title, description and author are normalized (NFC, no zero-width spaces) on save.

**Depends on:** BE-6.

### BE-15: Import script (5 points)

As the content owner, I want to load resources from a file, so that I can add content without admin screens.

- A command reads one documented file format, with a sample in the repository.
- A dry run reports every invalid row and writes nothing.
- A real run is all or nothing.
- Running the same file twice creates no duplicates (matched by slug).
- Rows are drafts unless marked to publish, and publishing uses the BE-7 service.

**Depends on:** BE-7. Real content also needs recorded permissions (content standard).

### BE-10a: Public list and details (5 points)

As a student, I want to browse published resources, so that I can find material without an account.

- `GET /resources` returns `{items, page, size, total}`, size at most 50.
- `GET /resources/{slug}` returns the fields the detail page shows.
- Drafts and unpublished resources are never listed, and return 404.
- Ordered by year, latest first; `sort` (`newest`, `title`) orders within a year.

**Depends on:** BE-7.

### BE-10b: Search and filters (5 points)

As a student, I want to search and filter, so that I find the right material quickly.

- `q` matches title, description and author, ignoring case, in Khmer and English. `%` and `_` are ordinary characters.
- `subject`, `category`, `language`, `level`, `year` follow section 6 of the MVP plan, including `bilingual`.
- The response also gives what the library page shows: matches per year over all pages, the years available and the size of the library.
- Tests cover the same cases as the frontend's filtering tests.

**Depends on:** BE-10a.

### FE-13: Connect the frontend to the API (5 points, was 3)

As a student, I want the site to show the real library, so that what I find exists.

- An API implementation of `ResourceRepository`; pages do not otherwise change how they read data.
- Home, library and detail show published resources. The sample-data notice is gone.
- The home page no longer freezes its data at build time, and the build needs no running API.
- Loading, empty, error and not-found states work.
- Browser tests run against the stand-in API, plus one manual run against the real one.

**Depends on:** BE-6, BE-10a, BE-10b. BE-15 for real data.

## 4. Totals if approved

| Part | Points |
|---|---|
| Security (BE-12a, BE-16) | 5 |
| Slice 2 (BE-6, BE-7, BE-15, BE-10a, BE-10b, FE-13) | 28 |
| Slice 3 (BE-11 now 3) | 21 |
| Slice 4 (BE-12 becomes BE-12b, 2) | 20 |
| **Remaining to launch** | **74** |

BE-17 (admin APIs, 5 points) is outside this total.

## 5. Next sprint

**Goal:** sign-in resists password guessing, the API runs on patched packages, and lookup data comes from the database.

| Order | ID | Story | Pts |
|---|---|---|---|
| 1 | BE-16 | Upgrade vulnerable dependencies | 2 |
| 2 | BE-12a | Limit sign-in attempts | 3 |
| 3 | BE-6 | Lookup data | 3 |
| | | **Committed** | **8** |
| Stretch | BE-7 | Resource model | 5 |

The upgrade goes first so that new code is written on the new versions. 8 points is one above the assumed 7 per 2-week sprint; drop BE-6 to BE-7's sprint if hours are short.

**Before it starts:** approve S1 to S5, give your hours per week (D5), and close or carry over the open Slice 1 checks.
