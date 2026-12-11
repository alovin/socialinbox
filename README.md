# SocialInbox

A browser extension that shows your social media feeds as a webmail inbox.
Browse Threads or X while the tab looks like a Gmail-style or Outlook-style
mail client.

It only changes how the page looks in your browser. There is no backend,
no account, and nothing you read leaves your machine.

| Source      | Themes                     |
| ----------- | -------------------------- |
| Threads     | Gmail-style, Outlook-style |
| X (Twitter) | Gmail-style, Outlook-style |

## Install (development build)

```sh
npm install
npm run build
```

- **Chrome / Edge:** open `chrome://extensions`, turn on Developer mode,
  choose "Load unpacked" and pick `dist/chrome`.
- **Firefox (128+):** open `about:debugging#/runtime/this-firefox`, choose
  "Load Temporary Add-on" and pick `dist/firefox/manifest.json`.

Then open x.com or threads.com. Press **Alt+Shift+M** to flip between the
inbox view and the real site. Use the toolbar popup to pick a theme or
turn the disguise off.

## Docs

- [Architecture](docs/architecture.md)
- [Plan](docs/plan.md)
- [Adding a source](docs/adding-a-source.md)
- [Adding a theme](docs/adding-a-theme.md)
- [Development](docs/development.md)

## License

[MIT](LICENSE). SocialInbox is not affiliated with Google, Microsoft, Meta or X Corp.
