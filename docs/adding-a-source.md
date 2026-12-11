# Adding a source

A source teaches SocialInbox to read one website. X lives in `src/sources/x/`
and Threads in `src/sources/threads/`; copy whichever is closer.

## 1. Find where the posts come from

Open the site with DevTools → Network, filter by `Fetch/XHR`, and scroll the
feed. Look for JSON responses that contain post text. Note:

- the URL pattern of the feed request, and of the request made when you open
  a single post;
- where each post object sits in the JSON, and its field names for id,
  author, text, time, media and counts;
- whether the first page is embedded in the HTML instead (search the page
  source for a phrase from the first post). Threads does this.

## 2. Write the capture spec: `src/sources/<id>/capture.ts`

```ts
export const fooCapture: CaptureSpec = {
  id: 'foo',
  matchHost: (hostname) => hostname === 'foo.example',
  capture: (url) => /\/api\/(feed|post)\b/.test(url),
};
```

This runs in the page on every request, so keep it to a cheap URL test.
Register it in `src/sources/captures.ts`.

## 3. Write the parser: `src/sources/<id>/parse.ts`

`parse(url, json)` returns `ParsedPost[]`: a normalized `Post` plus an
`origin`. Use `'timeline'` for posts that should appear in the inbox and
`'thread'` for posts fetched only because a thread was opened (replies).

Guidelines:

- Use the helpers in `src/core/json.ts` (`walk`, `dig`, `str`, `num`).
  Walking for a recognizable object, such as anything with a `tweet_results`
  key, survives layout changes better than a fixed path from the root.
- Never throw. Skip anything that does not have an id and an author.
- Give posts in one thread the same `conversationId` (usually the id of the
  thread's first post). The inbox shows one row per conversation.
- Show a repost as the original post with `repostedBy` set, and a quote with
  `quoted` set.
- `text` is plain text. Expand shortened links and decode HTML entities here,
  not in themes.
- Make `id` something you can read back from the post's URL, so a page
  opened on a post can jump straight into its thread.

## 4. Write the adapter: `src/sources/<id>/adapter.ts`

```ts
const nav = new NavTracker('/home');

export const fooAdapter: SourceAdapter = {
  ...fooCapture,
  name: 'Foo',
  parse: parseFoo,
  scanDocument: scanFooDocument, // optional
  openThread: (post) => nav.go(new URL(post.url).pathname),
  closeThread: () => nav.back(),
  loadMore: scrollPageToEnd,
  currentPostId: (loc) => /^\/post\/(\w+)/.exec(loc.pathname)?.[1],
};
```

`openThread` must make the real site load the thread so its replies arrive
through the interceptor. `NavTracker` clicks the site's own link when it can
find one. Feeds unmount posts that scrolled away, so often there is no link;
then it falls back to pushing the URL and firing `popstate`, or with
`new NavTracker(home, 'reload')` to loading the post page. Check on the real
site that the fallback makes the site fetch replies: Threads ignores a
synthetic `popstate`, so it uses `'reload'`.

Register the adapter in `src/sources/index.ts`.

## 5. Add the hosts to the manifest

Add the site's URL patterns to **both** content script entries in
`static/manifest.json`. Only request the hosts you need.

## 6. Test with fixtures

Save real responses, then trim and anonymize them: replace names, handles,
ids and image URLs, and keep only a few posts. Put them in
`test/fixtures/<id>/` and write `test/<id>.test.ts`. Cover at least: order,
authors, text cleanup, media, reposts, quotes, thread grouping and junk
input. See `test/x.test.ts`.

```sh
npm run typecheck && npm test
```

Then load the extension (see `development.md`) and check the real site.
