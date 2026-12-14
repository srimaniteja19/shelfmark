# Shelfmark

A personal study library of long-form, interactive lectures, styled like a cut-and-paste zine.

- **System Design** and **AI Engineering** tracks: standalone lectures (compression, events, deploys, workflows, Kafka vs RabbitMQ, search, embeddings).
- **Courses**: full multi-module courses.
  - *AI Fundamentals*: 18 modules, following the syllabus of Kirupa Chinnathambi's [AI Fundamentals](https://www.kirupa.com/ai_fundamentals/index.htm) series.
  - *Communication*: following his [Communication](https://www.kirupa.com/communication/index.htm) series (in progress).

Course text, examples and interactive plates are written fresh; each module links to the original articles.

## How it works

A dependency-free static site: `index.html`, `assets/` (CSS and the app), `lectures/` (one HTML fragment and one plates script per book). Routing is hash-based, reading progress and theme live in `localStorage`, and search runs in the browser.

## Run locally

```sh
python3 -m http.server 8000
# open http://localhost:8000
```

(Opening `index.html` directly from disk won't work, because lectures are fetched.)

## Deploy

Import the repository in Vercel with the **Other** framework preset, no build command, and the project root as the output directory. `vercel.json` only adds cache headers.

## Adding content

- New lecture or module: add `lectures/<id>.html` and `lectures/<id>.js`, then a `BOOKS` entry (and an `ART` cover) in `assets/app.js`.
- New course: add an entry to `COURSES` in `assets/app.js` and a `[data-track=<key>]` colour rule in `assets/site.css`.
