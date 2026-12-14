# Shelfmark

A personal study library of long-form, interactive lectures, styled like a cut-and-paste zine.

- **System Design** and **AI Engineering** tracks: standalone lectures (compression, events, deploys, workflows, Kafka vs RabbitMQ, search, embeddings).
- **Courses**: full multi-module courses.
  - *AI Fundamentals*: 18 modules, following the syllabus of Kirupa Chinnathambi's [AI Fundamentals](https://www.kirupa.com/ai_fundamentals/index.htm) series.
  - *Communication*: following his [Communication](https://www.kirupa.com/communication/index.htm) series.

Course text, examples and interactive plates are written fresh; each module links to the original articles.

## How it works

- **Front end:** a static site with no build step: `index.html`, `assets/` (CSS and the app), `lectures/` (one HTML fragment and one plates script per book). Routing is hash-based and search runs in the browser.
- **Progress:** always saved in the browser (`localStorage`). When you sign in, it also syncs to Postgres, so it follows you across devices.
- **API:** two Vercel functions in `api/`:
  - `api/auth/[action].js`: `signup`, `login`, `logout`, `me`. Passwords are hashed with scrypt; sessions are random tokens in an HttpOnly, SameSite=Lax cookie (only a SHA-256 of the token is stored); failed logins are rate-limited.
  - `api/progress.js`: `GET` returns your saved progress, `PUT` merges this browser's progress into it and returns the result. Merging means two devices never undo each other: parts read are combined, and "finished" and "where I stopped" take the most recent change.
- **Database:** any Postgres via `DATABASE_URL` (Neon on Vercel). Tables are created automatically on first use; `db/schema.sql` has the same SQL.
- Without the API (a plain static host or the claude.ai preview), the account button simply doesn't appear and everything stays in the browser.

## Environment variables

| Name | Needed | What it does |
|---|---|---|
| `DATABASE_URL` | Yes | Postgres connection string. Set automatically when Neon is connected to the Vercel project. |
| `SIGNUP_CODE` | Recommended | If set, creating an account needs this invite code, so strangers can't sign up. |
| `SIGNUP` | Optional | Set to `closed` to turn sign-ups off completely (sign-in still works). |

## Run locally

```sh
npm install
DATABASE_URL=postgres://... npm run dev   # any Postgres, local or Neon
# open http://localhost:3000
```

Static only, without accounts: `python3 -m http.server 8000`. (Opening `index.html` from disk won't work, because lectures are fetched.)

## Deploy

Import the repository in Vercel with the **Other** framework preset and no build command. Connect Neon from the project's **Storage** tab (this sets `DATABASE_URL`), add `SIGNUP_CODE`, and redeploy. `vercel.json` adds cache headers.

## Adding content

- New lecture or module: add `lectures/<id>.html` and `lectures/<id>.js`, then a `BOOKS` entry (and an `ART` cover) in `assets/app.js`.
- New course: add an entry to `COURSES` in `assets/app.js` and a `[data-track=<key>]` colour rule in `assets/site.css`.
