# Store publishing

Live listing: [Chrome Web Store](https://chromewebstore.google.com/detail/socialinbox/fpeaegipegfhcloaemiedcjdfmjheoac)

- [`listing.md`](listing.md): every field for the Chrome Web Store dashboard,
  ready to paste.
- [`assets/`](assets): store icon, screenshots and promo tiles.

Regenerate the images after UI changes with `npm run store` (macOS; needs
Google Chrome). They are rendered from the preview page with made-up sample
posts, so no real accounts appear in them.

## Releasing a new version

1. Bump `version` in `package.json` and update `CHANGELOG.md`.
2. Tag and push (`git tag v<version> && git push --tags`); the Release
   workflow attaches the zips to the GitHub release.
3. In the dashboard, open the item, choose **Package → Upload new package**,
   upload the Chrome zip and submit for review.
