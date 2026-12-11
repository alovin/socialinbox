# Contributing to SocialInbox

Thanks for helping! Bug reports, fixes for sites that changed, new sources
and new themes are all welcome.

## Ground rules

- **Privacy first.** SocialInbox never sends data anywhere. Pull requests that
  add network calls, analytics, remote code or new permissions will not be
  merged without a discussion first.
- **No trademarks.** Themes may evoke a mail client's layout, but must not ship
  another company's logos, wordmarks or proprietary assets.
- **Be kind.** This project follows our [Code of Conduct](CODE_OF_CONDUCT.md).

## Getting started

```sh
git clone https://github.com/yatping/socialinbox.git
cd socialinbox
npm install
npm run build      # then load dist/chrome as an unpacked extension
```

[docs/development.md](docs/development.md) covers loading the extension,
debugging and the theme preview page. [docs/architecture.md](docs/architecture.md)
explains how the pieces fit together.

## Making a change

1. Open an issue first for anything bigger than a small fix, so we can agree
   on the approach.
2. Create a branch from `main`.
3. Keep the change focused. Add or update tests:
   - parser changes need a fixture in `test/fixtures/<source>/` (trimmed and
     anonymized: no real names, handles, ids or image URLs);
   - UI changes should be checked visually with `npm run preview`.
4. Run `npm run check` (typecheck, formatting and tests). `npm run format`
   fixes formatting.
5. Update `docs/` and add a line under "Unreleased" in
   [CHANGELOG.md](CHANGELOG.md) if users would notice the change.
6. Open a pull request and fill in the template.

## A site changed and the inbox is stuck on "Loading…"

This is the most common kind of breakage and the most valuable fix.
[docs/development.md](docs/development.md#when-a-site-changes) walks through
capturing a fresh response, turning it into a fixture and fixing the parser.
If you cannot fix it yourself, open a "Site changed" issue.

## Adding a site or a theme

- New site: [docs/adding-a-source.md](docs/adding-a-source.md)
- New look: [docs/adding-a-theme.md](docs/adding-a-theme.md)

## Commit messages

Short, imperative subject lines with a scope, as in the existing history:
`sources: add Bluesky adapter`, `fix(threads): …`, `docs: …`.

## License

By contributing, you agree that your contributions are licensed under the
project's [MIT License](LICENSE).
