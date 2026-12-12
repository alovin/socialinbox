// Theme preview page for development: renders a theme with sample posts and
// no extension APIs. Query params: ?theme=<id>&thread=<postId>&now=<ISO time>&lang=<BCP 47>
// (`now` pins the clock and `lang` the formatting locale, for stable screenshots).
import type { SourceAdapter } from '../core/adapter';
import { PostStore } from '../core/store';
import { Controller } from '../content/controller';
import { themes } from '../themes';
import { samplePosts } from './sample';

const params = new URLSearchParams(location.search);
const pinned = Date.parse(params.get('now') ?? '');
if (Number.isFinite(pinned)) Date.now = () => pinned;
const lang = params.get('lang');
if (lang) useLocale(lang);
const themeId = params.get('theme') ?? Object.keys(themes)[0]!;
const thread = params.get('thread') ?? undefined;

const adapter: SourceAdapter = {
  id: 'preview',
  name: 'Preview',
  matchHost: () => true,
  capture: () => false,
  parse: () => [],
  openThread: () => {},
  closeThread: () => {},
  loadMore: () => {},
  currentPostId: () => thread,
};

const store = new PostStore();
new Controller(adapter, store, { enabled: true, themes: { preview: themeId } });
store.add(samplePosts(Date.now()));

/** Make number and date formatting default to `lang` instead of the machine's locale. */
function useLocale(lang: string): void {
  const NumberFormat = Intl.NumberFormat;
  Intl.NumberFormat = function (locales?: string | string[], options?: Intl.NumberFormatOptions) {
    return new NumberFormat(locales ?? lang, options);
  } as typeof Intl.NumberFormat;
  for (const name of ['toLocaleString', 'toLocaleDateString', 'toLocaleTimeString'] as const) {
    const original = Date.prototype[name];
    Date.prototype[name] = function (this: Date, locales?: string | string[], options?: Intl.DateTimeFormatOptions) {
      return original.call(this, locales ?? lang, options);
    };
  }
}
