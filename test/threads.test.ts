// @vitest-environment jsdom
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { threadsCapture } from '../src/sources/threads/capture';
import { threadsAdapter } from '../src/sources/threads/adapter';
import { parseThreads, scanThreadsDocument } from '../src/sources/threads/parse';

// jsdom replaces the URL global, so resolve fixtures from the project root.
const read = (name: string) => readFileSync(`test/fixtures/threads/${name}`, 'utf8');
const URL_ = 'https://www.threads.com/graphql/query';

describe('Threads capture', () => {
  it('matches the GraphQL endpoint on Threads hosts', () => {
    expect(threadsCapture.capture('https://www.threads.com/graphql/query')).toBe(true);
    expect(threadsCapture.capture('https://www.threads.net/api/graphql')).toBe(true);
    expect(threadsCapture.capture('https://www.threads.com/ajax/bz?x=1')).toBe(false);
    expect(threadsCapture.matchHost('www.threads.com')).toBe(true);
    expect(threadsCapture.matchHost('www.threads.net')).toBe(true);
    expect(threadsCapture.matchHost('x.com')).toBe(false);
  });
});

describe('Threads parser: feed', () => {
  const parsed = parseThreads(URL_, JSON.parse(read('feed.json')));
  const byId = (id: string) => parsed.find((p) => p.post.id === id)!.post;

  it('reads posts in order, skipping broken items and suggestions', () => {
    expect(parsed.map((p) => p.post.id)).toEqual(['DAbc001', 'DAbc002', 'DAbc003', 'DAbc006']);
    expect(parsed.every((p) => p.origin === 'timeline')).toBe(true);
  });

  it('groups a multi-item thread into one conversation, keyed by the root pk', () => {
    expect(byId('DAbc001').conversationId).toBe('3001');
    expect(byId('DAbc002').conversationId).toBe('3001');
  });

  it('reads author, text, date, media, metrics and url', () => {
    const p = byId('DAbc001');
    expect(p.author).toMatchObject({ name: 'Alice Example', handle: 'alice.example', verified: true });
    expect(p.text).toBe('Morning walk by the river\nThe light was perfect today.');
    expect(p.createdAt).toBe(1765368000 * 1000);
    expect(p.media).toEqual([
      { type: 'image', url: 'https://scontent.cdninstagram.com/img/1_big.jpg', alt: 'A river at dawn' },
    ]);
    expect(p.metrics).toEqual({ likes: 5, replies: 1, reposts: 0 });
    expect(p.url).toBe('https://www.threads.com/@alice.example/post/DAbc001');
  });

  it('falls back to the username when there is no full name', () => {
    expect(byId('DAbc006').author.name).toBe('carol.test');
  });

  it('shows reposts as the original with the reposter', () => {
    const p = byId('DAbc003');
    expect(p.text).toBe('An original idea worth sharing');
    expect(p.repostedBy?.handle).toBe('bob_sample');
  });

  it('reads quotes and carousels', () => {
    const p = byId('DAbc006');
    expect(p.quoted?.text).toBe('The quoted one');
    expect(p.media.map((m) => m.type)).toEqual(['image', 'video']);
  });

  it('never throws on junk', () => {
    expect(parseThreads(URL_, null)).toEqual([]);
    expect(parseThreads(URL_, { thread_items: [null, 3, { post: { user: 1 } }] })).toEqual([]);
  });
});

describe('Threads parser: post page', () => {
  it('reads the post sent as data.media', () => {
    const parsed = parseThreads(URL_, JSON.parse(read('post-page-media.json')));
    expect(parsed.map((p) => [p.post.id, p.post.conversationId, p.origin])).toEqual([['DRoot01', '5001', 'thread']]);
    expect(parsed[0]!.post.author.name).toBe('Sam Skater');
  });

  it('reads self-thread and direct replies into the root conversation', () => {
    const parsed = parseThreads(URL_, JSON.parse(read('post-page-replies.json')));
    expect(parsed.map((p) => p.post.id)).toEqual(['DSelf02', 'DRep003', 'DRep004', 'DRep005']);
    expect(parsed.every((p) => p.origin === 'thread' && p.post.conversationId === '5001')).toBe(true);
    // A quote inside a reply stays attached to it, not a separate message.
    expect(parsed.find((p) => p.post.id === 'DRep005')!.post.quoted?.text).toBe('quoted inside a reply');
  });

  it('skips related-post suggestions', () => {
    expect(parseThreads(URL_, JSON.parse(read('post-page-related.json')))).toEqual([]);
  });

  it('still reads the older containing_thread/reply_threads shape', () => {
    const parsed = parseThreads(URL_, JSON.parse(read('post-detail.json')));
    expect(parsed.map((p) => p.post.id)).toEqual(['DAbc001', 'DAbc002', 'DAbc010', 'DAbc011']);
    expect(parsed.every((p) => p.origin === 'thread' && p.post.conversationId === '3001')).toBe(true);
  });
});

describe('Threads page scan', () => {
  it('reads server-rendered feed data and ignores other scripts', () => {
    const doc = new DOMParser().parseFromString(read('home.html'), 'text/html');
    const parsed = scanThreadsDocument(doc);
    expect(parsed.map((p) => p.post.text)).toEqual(['Server-rendered first post']);
  });

  it('reads a server-rendered post page: the post and its replies, with no thread_items', () => {
    const doc = new DOMParser().parseFromString(read('post-page.html'), 'text/html');
    const parsed = scanThreadsDocument(doc);
    expect(parsed.map((p) => p.post.id)).toEqual(['DRoot01', 'DSelf02', 'DRep003', 'DRep004', 'DRep005']);
    expect(parsed.every((p) => p.origin === 'thread' && p.post.conversationId === '5001')).toBe(true);
  });
});

describe('Threads adapter', () => {
  it('reads the post code from a post URL', () => {
    expect(threadsAdapter.currentPostId!({ pathname: '/@alice.example/post/DAbc001' } as Location)).toBe('DAbc001');
    expect(threadsAdapter.currentPostId!({ pathname: '/' } as Location)).toBeUndefined();
  });
});
