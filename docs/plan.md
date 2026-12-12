# Implementation plan

SocialInbox is a browser extension that shows social media feeds in a
webmail-style interface. This plan tracks how the first version is built.
Each step is one commit.

## Goals

- Read Threads and X (Twitter) feeds in a Gmail-style or Outlook-style UI.
- No backend: everything runs in the browser and nothing leaves it.
- Sources and themes are independent: adding a site or a theme means writing
  one module, never touching the others.
- Themes evoke webmail clients without copying trademarks: no Google or
  Microsoft logos, product names or proprietary assets.

## Non-goals (v0.1)

- Posting, replying or liking from the disguised UI (read-only first; the
  "Open original" action switches back to the real site).
- Mobile browsers.
- A hosted backend, accounts or analytics of any kind.

## Steps

| #   | Step                                                                                 | Status |
| --- | ------------------------------------------------------------------------------------ | ------ |
| 1   | Project docs: `AGENTS.md`, `docs/` (plan, architecture)                              | done   |
| 2   | Tooling: TypeScript, esbuild build, Vitest, MV3 manifest                             | done   |
| 3   | Core: normalized model, post store, adapter/theme contracts, settings, email mapping | done   |
| 4   | Network bridge: main-world `fetch`/XHR interceptor with replay buffer                | done   |
| 5   | X source adapter + fixtures + tests                                                  | done   |
| 6   | Gmail-style theme                                                                    | done   |
| 7   | Content controller (overlay, boss key, tab disguise) + popup settings                | done   |
| 8   | Outlook-style theme                                                                  | done   |
| 9   | Threads source adapter + fixtures + tests                                            | done   |
| 10  | Docs: adding a source, adding a theme, development guide                             | done   |

## Later

- Actions (like, reply) routed to the site's own controls.
- Folder mapping (e.g. "Following" vs "For you" as folders).
- Search box filtering the loaded posts.
- Firefox Add-ons listing (the Chrome Web Store listing is live).
- More sources (Bluesky, Mastodon, Reddit) and themes.
