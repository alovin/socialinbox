# Architecture

```
            page (main world)                     content script (isolated world)
 ┌───────────────────────────────┐      ┌─────────────────────────────────────────────┐
 │ interceptor.ts                │      │ content.ts                                  │
 │  patches fetch + XHR          │ post │  bridge  ──▶ SourceAdapter.parse() ──▶ Store │
 │  captures JSON responses      │─────▶│                                    │        │
 │  whose URL matches the source │ msg  │              Controller ◀──────────┘        │
 └───────────────────────────────┘      │                  │                           │
                                        │                  ▼                           │
                                        │  Theme.mount(shadowRoot) / Theme.update(vm)  │
                                        └─────────────────────────────────────────────┘
```

## Layers

**Source adapters** (`src/sources/<id>/`) know one website. An adapter:

- declares which hostnames it runs on and which network requests carry feed
  data (`matchHost`, `capture`);
- turns a captured JSON payload into normalized `Post` objects (`parse`);
- can read data the page embedded at load time (`scanDocument`, optional);
- maps UI intents back onto the real site (`openThread`, `closeThread`,
  `loadMore`, `originalUrl`).

Parsers are pure functions of JSON and are unit tested against fixtures.

**The normalized model** (`src/core/model.ts`) is the only thing themes see:
`Post`, `Author`, `Media`, grouped by `conversationId`.

**The store** (`src/core/store.ts`) deduplicates posts by id, remembers
which posts belong in the inbox (timeline posts) and notifies subscribers.

**Themes** (`src/themes/<id>/`) know one look. A theme gets a `ShadowRoot`
and a set of `ViewActions` on `mount`, and a `ViewModel` on every `update`.
Themes never talk to adapters or the page directly. Shared mapping from posts
to email-like fields (subject, snippet, date label) lives in
`src/core/email.ts` so all themes present a post the same way.

**The controller** (`src/content/controller.ts`) ties everything together:
it owns the overlay host element, view state (inbox or thread), settings,
the boss key and the tab disguise (title and favicon).

## Why an overlay instead of restyling the site

Social sites ship obfuscated, frequently changing class names. Restyling
their DOM would break constantly. Instead the real page keeps running
underneath a full-screen overlay rendered in a Shadow DOM, and data comes
from the page's own API responses. When a site changes, only its adapter's
parser needs fixing, and fixtures show exactly what changed.

The page underneath still does the work of fetching: `loadMore` scrolls the
real page so its infinite scroll fires, and `openThread` navigates the
site's own router so it fetches replies.

## Why two content scripts

`fetch` and `XMLHttpRequest` can only be patched in the page's own JavaScript
world, so `interceptor.ts` runs with `"world": "MAIN"` at `document_start`.
It cannot use extension APIs, so it forwards payloads with
`window.postMessage`. Because the two scripts start in no guaranteed order,
the interceptor buffers payloads and replays them when the content script
announces it is ready.

## Settings

Stored in `chrome.storage.sync`: whether the disguise is enabled and which
theme each source uses. The popup edits them; the controller listens for
changes and swaps themes live.
