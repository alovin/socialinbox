// Helpers for steering a single-page app that sits underneath the overlay.

/**
 * What to do when the site has no link to `path` in the page (feeds unmount
 * posts that scrolled away): `popstate` pushes the URL and tells the router,
 * which works for routers that listen to popstate; `reload` loads the page
 * at that URL, which always works but is slower.
 */
export type NavFallback = 'popstate' | 'reload';

/**
 * Navigate the site's own router to `path`. Clicking a real link the site
 * rendered is the most faithful; otherwise use the fallback.
 */
export function navigateSpa(path: string, fallback: NavFallback = 'popstate'): void {
  const link = findLink(path);
  if (link) {
    link.click();
    return;
  }
  if (fallback === 'reload') {
    location.assign(path);
    return;
  }
  history.pushState(history.state, '', path);
  window.dispatchEvent(new PopStateEvent('popstate', { state: history.state }));
}

function findLink(path: string): HTMLAnchorElement | undefined {
  for (const a of document.querySelectorAll<HTMLAnchorElement>('a[href]')) {
    try {
      const u = new URL(a.href);
      if (u.origin === location.origin && u.pathname === path) return a;
    } catch {
      // Unparseable href; skip.
    }
  }
  return undefined;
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

/**
 * Remembers whether we navigated the site away, so closing a thread can go
 * back instead of guessing where the user came from.
 */
export class NavTracker {
  private depth = 0;
  constructor(
    private home: string,
    private fallback: NavFallback = 'popstate',
  ) {}

  go(path: string): void {
    if (location.pathname === path) return;
    this.depth++;
    navigateSpa(path, this.fallback);
  }

  back(): void {
    if (this.depth > 0) {
      this.depth--;
      history.back();
    } else if (location.pathname !== this.home) {
      navigateSpa(this.home, this.fallback);
    }
  }
}
