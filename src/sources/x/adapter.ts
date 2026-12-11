import type { SourceAdapter } from '../../core/adapter';
import { NavTracker, scrollPageToEnd } from '../../core/spa';
import { xCapture } from './capture';
import { parseX } from './parse';

const nav = new NavTracker('/home');

export const xAdapter: SourceAdapter = {
  ...xCapture,
  name: 'X (Twitter)',
  parse: parseX,
  openThread(post) {
    nav.go(`/${post.author.handle}/status/${post.id}`);
  },
  closeThread() {
    nav.back();
  },
  loadMore: scrollPageToEnd,
  currentPostId(loc) {
    return /^\/[^/]+\/status\/(\d+)/.exec(loc.pathname)?.[1];
  },
};
