// Helpers for steering a single-page app that sits underneath the overlay.

/**
 * Navigate the site's own router to `path`. Clicking a real link the site
 * rendered is the most faithful; otherwise push the URL and tell the router.
 */
export function navigateSpa(path: string, doc: Document = document): void {
  const link = doc.querySelector<HTMLAnchorElement>(`a[href="${cssEscape(path)}"]`);
  if (link) {
    link.click();
    return;
  }
  history.pushState(history.state, '', path);
  window.dispatchEvent(new PopStateEvent('popstate', { state: history.state }));
}

/** Scroll the real page to its end so its infinite scroll fetches more. */
export function scrollPageToEnd(): void {
  const el = document.scrollingElement ?? document.documentElement;
  window.scrollTo(0, el.scrollHeight);
}

function cssEscape(s: string): string {
  return typeof CSS !== 'undefined' && CSS.escape ? CSS.escape(s) : s.replace(/["\\]/g, '\\$&');
}

/**
 * Remembers whether we navigated the site away, so closing a thread can go
 * back instead of guessing where the user came from.
 */
export class NavTracker {
  private depth = 0;
  constructor(private home: string) {}

  go(path: string): void {
    if (location.pathname === path) return;
    this.depth++;
    navigateSpa(path);
  }

  back(): void {
    if (this.depth > 0) {
      this.depth--;
      history.back();
    } else if (location.pathname !== this.home) {
      navigateSpa(this.home);
    }
  }
}
