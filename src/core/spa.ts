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

/**
 * Scroll the real page to its end so its infinite scroll fetches more.
 * Some sites scroll an inner element instead of the window; find it.
 */
export function scrollPageToEnd(): void {
  const root = document.scrollingElement ?? document.documentElement;
  if (root.scrollHeight > window.innerHeight + 10) {
    window.scrollTo(0, root.scrollHeight);
    return;
  }
  const inner = findScroller(document.body);
  if (inner) inner.scrollTop = inner.scrollHeight;
}

function findScroller(start: Element | null): HTMLElement | undefined {
  if (!start) return undefined;
  const walker = document.createTreeWalker(start, NodeFilter.SHOW_ELEMENT);
  let best: HTMLElement | undefined;
  for (let i = 0, n = walker.nextNode(); n && i < 3000; i++, n = walker.nextNode()) {
    const el = n as HTMLElement;
    if (el.id === 'socialinbox-root' || el.scrollHeight <= el.clientHeight + 100) continue;
    const oy = getComputedStyle(el).overflowY;
    if ((oy === 'auto' || oy === 'scroll') && (!best || el.scrollHeight > best.scrollHeight)) best = el;
  }
  return best;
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
