import type { CaptureSpec } from '../../core/capture';

const HOSTS = new Set(['www.threads.com', 'threads.com', 'www.threads.net', 'threads.net']);

export const threadsCapture: CaptureSpec = {
  id: 'threads',
  matchHost: (hostname) => HOSTS.has(hostname),
  // Threads sends every query to one GraphQL endpoint; the parser filters.
  capture: (url) => /\/(api\/)?graphql(\/query)?\/?(\?|$)/.test(url),
};
