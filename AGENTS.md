# AGENTS.md

Guidance for AI coding agents (and humans) working on SocialInbox.

## What this is

A Manifest V3 browser extension (Chrome and Firefox) that shows social media
feeds (Threads, X) in a webmail-style UI (Gmail-style, Outlook-style).
There is no backend. Read `docs/architecture.md` before changing anything
structural, and `docs/plan.md` for what is done and what is next.

## Commands

```sh
npm install
npm run build       # bundles to dist/chrome and dist/firefox
npm run watch       # rebuild on change
npm test            # vitest
npm run typecheck   # tsc --noEmit
```

Run `npm run typecheck && npm test` before every commit.

## Layout

```
src/core/        model, store, contracts (SourceAdapter, Theme), registry, email mapping
src/content/     interceptor (main world), content entry, controller
src/sources/<id> one folder per website: adapter + pure parser
src/themes/<id>  one folder per look: theme class + styles
src/popup/       settings popup
static/          manifest template, icons, popup html
test/            vitest specs and JSON fixtures
docs/            architecture, plan, how-to guides
```

## Rules

- **Keep sources and themes independent.** A theme imports only from
  `src/core` and `src/themes/shared`. A source imports only from `src/core`.
  Neither imports the other.
- **Parsers are pure.** `parse(url, json)` takes captured JSON and returns
  `Post[]` with no DOM or network access, so it can be tested with fixtures.
  Walk JSON defensively: sites change shapes often, and a missing field must
  never throw.
- **Every parser change needs a fixture.** Put a trimmed, anonymized response
  in `test/fixtures/<source>/` and a spec next to the others.
- **No trademarks.** Themes may evoke a webmail layout but must not use
  Google or Microsoft logos, product names or proprietary assets in the UI.
  Icons are our own inline SVG.
- **Privacy.** Nothing may leave the browser. Do not add network calls,
  analytics, remote code or new host permissions without discussing it.
- **Render through the Shadow DOM** so page CSS cannot leak in and ours
  cannot leak out. Do not modify the real site's DOM beyond the overlay host
  and the tab disguise (title, one favicon `<link>`, hidden root scrollbar),
  and undo all of it when the overlay is hidden.
- **No frameworks in the content script.** Use the `h()` helper in
  `src/themes/shared/dom.ts`; bundle size matters for content scripts.
- Keep `docs/` current when behavior or structure changes.

## Adding things

- New website: `docs/adding-a-source.md`.
- New look: `docs/adding-a-theme.md`.
