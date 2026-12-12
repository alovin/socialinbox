# Changelog

All notable changes to this project are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project uses
[Semantic Versioning](https://semver.org/).

## [Unreleased]

## [1.1.0] - 2026-12-12

### Added

- Upload your own logo in the settings. It replaces the "Mail" mark in both
  themes and, optionally, the tab icon. Uploads are re-drawn as small PNGs and
  kept in local extension storage only.
- A full settings page (the extension's options), where the upload lives.

## [1.0.2] - 2026-12-12

### Added

- Each message in a conversation shows its stats as a quiet line under the
  body, like mail metadata: "171 likes · 6 reposts · 3 replies · 1.5K views".
  Zero counts are left out, and numbers follow your locale.

## [1.0.1] - 2026-12-12

### Fixed

- Threads: a conversation showed for a moment and then went blank when
  Threads loaded the post as a new page. Post pages embed the post and its
  replies in the HTML without `thread_items`, and the page scan skipped them.
- The overlay is put back immediately if a site removes it from the page.

## [1.0.0] - 2026-12-12

First stable release, published to the Chrome Web Store. No functional
changes since 0.1.1.

## [0.1.1] - 2026-12-12

### Added

- Chrome Web Store listing, screenshots and promo images (`store/`), and
  `npm run store` to regenerate them.

### Changed

- Clearer extension summary in the store and the browser's extension list.
- Privacy policy lists support@orangolabs.com as a contact.

## [0.1.0] - 2026-12-11

First release.

### Added

- Shows X (Twitter) and Threads feeds as a webmail inbox, one row per
  conversation, with read/unread state.
- Gmail-style theme and Outlook-style theme (three panes with a reading pane).
- Conversation view with replies, quoted posts as forwarded messages, and
  photos and videos as attachments.
- Infinite scroll that asks the real site for older posts.
- Alt+Shift+M boss key to switch between the inbox and the real site.
- Tab disguise: mail-style title and favicon while the inbox is shown.
- Popup to turn the extension on or off and pick a theme per site, with
  links to the source code.
- Chrome (Manifest V3) and Firefox 128+ builds.

[Unreleased]: https://github.com/yatping/socialinbox/compare/v1.1.0...HEAD
[1.1.0]: https://github.com/yatping/socialinbox/compare/v1.0.2...v1.1.0
[1.0.2]: https://github.com/yatping/socialinbox/compare/v1.0.1...v1.0.2
[1.0.1]: https://github.com/yatping/socialinbox/compare/v1.0.0...v1.0.1
[1.0.0]: https://github.com/yatping/socialinbox/compare/v0.1.1...v1.0.0
[0.1.1]: https://github.com/yatping/socialinbox/compare/v0.1.0...v0.1.1
[0.1.0]: https://github.com/yatping/socialinbox/releases/tag/v0.1.0
