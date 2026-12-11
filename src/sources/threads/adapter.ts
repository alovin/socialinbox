import type { SourceAdapter } from '../../core/adapter';
import { NavTracker, scrollPageToEnd } from '../../core/spa';
import { threadsCapture } from './capture';
import { parseThreads, scanThreadsDocument } from './parse';

// Threads' router ignores synthetic popstate, so load the post page when its link is gone.
const nav = new NavTracker('/', 'reload');

export const threadsAdapter: SourceAdapter = {
  ...threadsCapture,
  name: 'Threads',
  parse: parseThreads,
  scanDocument: scanThreadsDocument,
  openThread(post) {
    nav.go(new URL(post.url).pathname);
  },
  closeThread() {
    nav.back();
  },
  loadMore: scrollPageToEnd,
  currentPostId(loc) {
    return /^\/@[^/]+\/post\/([^/?#]+)/.exec(loc.pathname)?.[1];
  },
};
