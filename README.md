# Shelfmark

A private study library of long-form, interactive courses, styled like a cut-and-paste zine. Everything except the homepage is behind sign-in.

| Course | Modules | Source |
|---|---|---|
| AI Fundamentals | 18 | Follows the syllabus of Kirupa Chinnathambi's [AI Fundamentals](https://www.kirupa.com/ai_fundamentals/index.htm); text and plates written fresh, each module links to the originals |
| AI Engineering | 2 | Original |
| System Design | 5 | Original |
| Communication | 4 | Follows Kirupa Chinnathambi's [Communication](https://www.kirupa.com/communication/index.htm) series, same approach |

## Stack

- **Next.js (App Router)**. Every module page is prerendered at build time from `content/lectures/<id>.html`, so pages are static and fast. Interactive bits (progress, search, account, themes, plates) are small client components.
- **Routes**: `/` (public homepage), `/login`, `/library`, `/courses/<course>`, `/courses/<course>/<module>`. Old `/#hash` links redirect to the new paths.
- **Sign-in**: `proxy.js` checks a signed session cookie (HMAC) on every request, with no database call, and sends signed-out visitors to `/login`. That covers pages, the plates scripts in `public/lectures/` and `/search-index.json`.
- **Accounts and progress**: `app/api/auth/[action]` (signup, login, logout, me) and `app/api/progress` (GET, and PUT that merges devices). Passwords are scrypt hashes; sessions live in Postgres (only a SHA-256 of the token is stored) and the cookie is HttpOnly and SameSite=Lax. Failed logins are rate-limited.
- **Database**: any Postgres via `DATABASE_URL` (Neon on Vercel). Tables are created on first use; `db/schema.sql` has the same SQL.
- **Fonts**: self-hosted through Fontsource (Space Grotesk, Space Mono, JetBrains Mono).

## Environment variables

| Name | Needed | What it does |
|---|---|---|
| `DATABASE_URL` | Yes | Postgres connection string. Set automatically when Neon is connected to the Vercel project. |
| `AUTH_SECRET` | Recommended | Signs session cookies. Any long random string (`openssl rand -base64 32`). Without it, a key derived from `DATABASE_URL` is used. |
| `SIGNUP_CODE` | Recommended | If set, creating an account needs this invite code. |
| `SIGNUP` | Optional | `closed` turns sign-ups off (sign-in still works). |

## Run locally

```sh
npm install
DATABASE_URL=postgres://... npm run dev        # Neon or any Postgres reachable over Neon's HTTP driver
LOCAL_PG=1 DATABASE_URL=postgres://localhost/shelfmark npm run dev   # a plain local Postgres
```

## Deploy

Vercel builds it as a Next.js app (`vercel.json` sets the framework). Connect Neon in the project's **Storage** tab, add `AUTH_SECRET` and `SIGNUP_CODE`, and deploy.

## Adding content

- New module: `content/lectures/<id>.html` (the text), `public/lectures/<id>.js` (its plates), then a `BOOKS` entry and an `ART` cover in `lib/catalog.js`, and the module in its course's `parts`.
- New course: an entry in `COURSES` in `lib/catalog.js` and a `[data-track=<key>]` colour rule in `styles/site.css`.
