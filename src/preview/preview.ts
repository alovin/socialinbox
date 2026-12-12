// Theme preview page for development: renders a theme with sample posts and
// no extension APIs. Query params: ?theme=<id>&thread=<postId>&now=<ISO time>
// (`now` pins the clock so screenshots get stable dates).
import type { SourceAdapter } from '../core/adapter';
import { PostStore } from '../core/store';
import { Controller } from '../content/controller';
import { themes } from '../themes';
import { samplePosts } from './sample';

const params = new URLSearchParams(location.search);
const pinned = Date.parse(params.get('now') ?? '');
if (Number.isFinite(pinned)) Date.now = () => pinned;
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
