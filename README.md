# Shelfmark

A private study library of long-form, interactive courses, styled like a cut-and-paste zine. Everything except the homepage is behind sign-in.

| Course | Modules | Source |
|---|---|---|
| AI Fundamentals | 18 | Follows the syllabus of Kirupa Chinnathambi's [AI Fundamentals](https://www.kirupa.com/ai_fundamentals/index.htm); text and plates written fresh, each module links to the originals |
| AI Engineering | 2 | Original |
| System Design | 5 | Original |
| Communication | 4 | Follows Kirupa Chinnathambi's [Communication](https://www.kirupa.com/communication/index.htm) series, same approach |

## Stack

- **Next.js (App Router)** on Vercel, **Postgres** (Neon) for everything: accounts, reading progress and all content. The repo holds code only.
- **Content in the database**:
  - `courses`: name, code, blurb, credit, parts and module outline.
  - `modules`: metadata, cover art, the source HTML, the processed HTML the reader shows, chapters, search passages and the plates script.
  - `assets`: shared files such as `lectures/kit.js` and `lectures/search-vectors.json`.
  HTML is processed once when it is written (`lib/process.js`), not on every request.
- **Pages** read from the database and are cached (ISR). Writing content through the admin API refreshes them straight away; otherwise they refresh hourly.
- **Routes**: `/` (public homepage), `/login`, `/library`, `/courses/<course>`, `/courses/<course>/<module>`. `/lectures/<file>` serves plates scripts and assets from the database. Old `/#hash` links redirect.
- **Sign-in**: `proxy.js` checks a signed session cookie on every request (no database call) and sends signed-out visitors to `/login`. That covers pages, plates scripts and `/search-index.json`.
- **Accounts and progress**: `app/api/auth/[action]` and `app/api/progress` (merges devices). Passwords are scrypt hashes; sessions are stored hashed; failed logins are rate-limited.

## Reader features

- **Highlights and margin notes**: select text in a module to highlight it (four colours) or add a note; click a highlight to edit it. Stored per user in `highlights`, anchored to a passage by chapter, passage index and character offsets. `/notes` lists them by course and module, filters by course, and exports Markdown. API: `/api/highlights`.
- **Pocket plates**: every plate has an "Open alone" link to `/plate/<module>/<plate>`, a page with just that simulation, previous and next plates, and a list of the module's plates.
- **Reading year**: the reader logs each module opened and each part finished per local day (`activity`, `/api/activity`). The library shows a year heatmap with current and longest streak.
- **Learning paths**: `paths` holds goals as ordered module lists across courses (editable through the admin API). `/paths` lists them; starting one at a weekly pace (`user_paths`, `/api/paths`) gives a week-by-week plan that tracks progress and shows whether you are on track. The library shows your current week.

## Course requests (built from the Claude chat)

1. The library owner adds a request at `/requests` (stored in `requests`, status `queued`).
2. In the Claude chat, "check my requests": Claude reads the queue (`GET /api/admin/requests?status=queued`), marks it `building`, builds the module(s), uploads them through `POST /api/admin/content` with `status: 'draft'` and the `request_id`, then marks the request `ready` with a message.
3. Drafts never appear in the library, search or course pages. The owner previews them at `/preview/<module>`, then presses **Publish** (drafts go live) or **Send back** with notes (back to `queued`).

The owner is whoever is listed in `ADMIN_EMAILS` (comma-separated), or the first account created if that is not set.

## Content admin API

`/api/admin/content`, with `Authorization: Bearer <ADMIN_TOKEN>`:

- `GET`: the catalogue.
- `GET ?module=<id>`: one module, including its source HTML and plates script.
- `POST { courses?, modules?, assets?, remove? }`: create or update; pages refresh immediately.

Field lists are at the top of `app/api/admin/content/route.js`. This is how new courses get added without touching the repo.

## Seeding a new database

`npm run build` runs `db/seed.mjs` first. If a `db/seed.json` is present (same shape as the admin API's POST body, plus a `version`), it loads it into Postgres once. The repo ships without one: the content already lives in the production database.

## Environment variables

| Name | Needed | What it does |
|---|---|---|
| `DATABASE_URL` | Yes | Postgres connection string. Set automatically when Neon is connected to the Vercel project. |
| `AUTH_SECRET` | Recommended | Signs session cookies. Any long random string (`openssl rand -base64 32`). Without it, a key derived from `DATABASE_URL` is used. |
| `SIGNUP_CODE` | Recommended | If set, creating an account needs this invite code. |
| `SIGNUP` | Optional | `closed` turns sign-ups off (sign-in still works). |
| `ADMIN_EMAILS` | Recommended | Your email: the account that can use `/requests` and see drafts. Defaults to the first account created. |
| `ADMIN_TOKEN` | For the admin API | A long random string (24+ characters). Without it the admin API is off. |

## Run locally

```sh
npm install
DATABASE_URL=postgres://... npm run dev        # Neon or any Postgres reachable over Neon's HTTP driver
LOCAL_PG=1 DATABASE_URL=postgres://localhost/shelfmark npm run dev   # a plain local Postgres
```

## Deploy

Vercel builds it as a Next.js app (`vercel.json` sets the framework). Connect Neon in the project's **Storage** tab, add `AUTH_SECRET` and `SIGNUP_CODE`, and deploy.

## Adding content

Through the admin API: POST a course (with its parts outline) and its modules. Each module's `source_html` uses the lecture format: `section.chapter[data-ch]` parts, `figure.plate` boxes with `[data-plate]`, and an optional `plates_js` defining `window.SM_PLATES`. Courses with a `credit` load `lectures/kit.js` before their plates. New course colours need a `[data-track=<key>]` rule in `styles/site.css`.
