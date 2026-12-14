# Shelfmark design system

A private study library of long-form lectures, shelved like a colour-banded paperback series.

## World
- Every lecture is a book in a numbered series: System Design books are SD 1, SD 2…, AI Engineering books are AI 1, AI 2….
- The signature form is the three-band cover: ink band / white title band / ink band. Every book prints in its own risograph ink. It appears on the shelf (3D book), the track page (catalogue entries), and the lecture cover page.
- Zine print: flat ink fields, thick black rules, hard offset shadows, stickers and outlined display numerals.

## Look: kinetic zine (chosen Dec 2026, built with the UI/UX Pro Max skill)
- Type: Space Grotesk (display and reading; uppercase, tight tracking for display), Space Mono for labels, stickers and buttons, JetBrains Mono for code and plate cells (`--mono`).
- Paper `#F2EFE6` and off-black `#111`, 3px black rules, square corners, hard unblurred offset shadows, tilted stickers (`.stk`).
- Inks: lime `#C6F432`, hot pink `#FF3E9A`, violet `#6B4BFF`, cyan `#3FD0FF`, yellow `#FFE14D`, mint `#2EE6A6`, lavender `#C4B0FF`. No orange, no mid blue.
- Tracks: System Design is lime, AI Engineering is pink (`data-track`). Each book has `ink` in BOOKS and renders with `data-ink`, which sets `--t` (its ink), `--t-on` (text on it) and two partner inks `--p1`/`--p2` for cover art, stickers and opener shapes. New books without an ink take the next one in the ring.
- Skins: paper, lilac `#ECE6FF`, night `#121212`. The inks stay the same in every skin.
- Colour words never appear in plate captions; use the `.sw` swatches so text stays right in every skin and ink.

## Covers
`.cv`: track-colour top band, illustration panel (48%), cover-paper title band, thin bottom strip. Sized with container query units so one component works from a 44px search thumbnail to the 176px shelf book. Each book has a geometric illustration in `ART` (app.js), drawn in cover paper, the two partner inks and ink on the book's ink; new books without one get a generated fallback.

## Search
The masthead button, `/` or Ctrl/Cmd+K opens a palette that indexes every passage of every lecture (fetched on first open) and ranks with BM25; choosing a result opens the book and scrolls to the passage.

## Type
- Jost 400–700: covers, headings, UI, labels, tables.
- Source Serif 4: the reading column, 18px / 1.68, max 68ch.
- JetBrains Mono: code, data, token cells only.

## Components
- Masthead with the oval colophon (three leaning spines).
- Lecture: cover page → running head (sticky, progress ribbon, part picker) → overview with contents and read ticks → chapter openers (tint band, large part number) → calm column → plates.
- Plate: bordered figure, track-colour header strip "Plate N · name", body with controls (pill presets, sliders, Back/Next/Play steppers), caption footer.
- Tables: 1.5px ink header rule, 1px row rules, Jost 15px. Code: dark block with a language label and Copy.
- Key idea callout: tint panel. Formulae: wash panel, serif italic variables.

## Motion
- Focal moments: a book pulls off the shelf and turns to face you (home); a run of letters collapses into its code (lecture cover).
- Ease `cubic-bezier(.16,1,.3,1)`. Everything respects prefers-reduced-motion. WebGL only inside the plate that needs it, loaded near the viewport and paused off screen.

## Adding a lecture
1. Add an entry to `BOOKS` in `assets/app.js` (id, track, next number, title, short, sub, parts, plates, minutes, added, src, js), and a cover illustration in `ART`.
2. Add `lectures/<id>.html`: a `.cover-art` element, then `<section class="chapter" id="ch-…" data-ch data-num data-title data-short>` per part, each with a `header.opener` and `.col` reading blocks, plates as `<figure class="plate">…<div class="pb" data-plate="name">`.
3. Add `lectures/<id>.js` defining `window.SM_PLATES = { init(root), stop() }` for that book's plates.

## Courses
Courses live in their own section (`#courses`, nav "Courses"), separate from the track shelves. A course is an entry in `COURSES` (app.js) with a key, code, hash, blurb, credit and `parts → modules → lessons`. Each module that has been written is a normal BOOKS entry with `track` set to the course key and `no` set to the module number; the course page shows written modules with covers and the rest as "Not yet written".
- AI Fundamentals (`af`, AF 1 to AF 18) follows the syllabus of Kirupa Chinnathambi's series on kirupa.com. Text, examples and plates are original; every opener names the original lesson(s) (`p.orig`) and each module ends with links to them.
- To add a module: write `lectures/<id>.html` and `.js`, add a BOOKS entry with `track: 'af', no: N`, and an `ART` entry.
