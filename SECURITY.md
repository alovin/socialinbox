# Security Policy

SocialInbox runs inside your browser on the pages of the sites it supports,
so security problems matter even though it has no server.

## Supported versions

Only the latest release receives fixes.

## Reporting a vulnerability

Please **do not open a public issue**. Report it privately through GitHub's
[private vulnerability reporting](https://github.com/yatping/socialinbox/security/advisories/new).

Useful details: the affected version, browser, site, steps to reproduce and
what an attacker could do. You can expect an acknowledgement within a week.

Things we especially want to hear about:

- any way for page content (a post, a name, a link) to run script or inject
  markup into the overlay;
- any way for data to leave the browser;
- the extension requesting or using more access than it needs.
