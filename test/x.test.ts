import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parseX } from '../src/sources/x/parse';
import { xCapture } from '../src/sources/x/capture';

const fixture = (name: string) => JSON.parse(readFileSync(new URL(`./fixtures/x/${name}`, import.meta.url), 'utf8'));
const HOME = 'https://x.com/i/api/graphql/abc123/HomeTimeline?variables=%7B%7D';
const DETAIL = 'https://x.com/i/api/graphql/def456/TweetDetail?variables=%7B%7D';

describe('X capture', () => {
  it('matches feed operations only', () => {
    expect(xCapture.capture(HOME)).toBe(true);
    expect(xCapture.capture(DETAIL)).toBe(true);
    expect(xCapture.capture('https://x.com/i/api/graphql/zzz/UserByScreenName')).toBe(false);
    expect(xCapture.matchHost('x.com')).toBe(true);
    expect(xCapture.matchHost('www.threads.com')).toBe(false);
  });
});

describe('X parser: home timeline', () => {
  const parsed = parseX(HOME, fixture('home-timeline.json'));
  const posts = parsed.map((p) => p.post);
  const byId = (id: string) => posts.find((p) => p.id === id)!;

  it('keeps tweets in order and skips ads, tombstones and users', () => {
    expect(posts.map((p) => p.id)).toEqual([
      '1866000000000000001',
      '1865000000000000009', // the retweeted original
      '1866000000000000004',
      '1866000000000000005',
      '1866000000000000006',
      '1866000000000000008',
    ]);
    expect(parsed.every((p) => p.origin === 'timeline')).toBe(true);
  });

  it('reads authors in both the new and legacy user shapes', () => {
    expect(byId('1866000000000000001').author).toMatchObject({
      name: 'Alice Example',
      handle: 'alice_ex',
      verified: true,
      avatarUrl: 'https://pbs.twimg.com/profile_images/101/a_bigger.jpg',
    });
    expect(byId('1866000000000000008').author).toMatchObject({ name: 'Bob Sample', handle: 'bobsample' });
  });

  it('cleans text: expands links, drops media links, decodes entities', () => {
    expect(byId('1866000000000000001').text).toBe('Sunset over the bay & the bridge https://example.com/photos');
  });

  it('reads media, metrics, dates and urls', () => {
    const p = byId('1866000000000000001');
    expect(p.media).toEqual([
      { type: 'image', url: 'https://pbs.twimg.com/media/p1.jpg', alt: 'A sunset' },
      { type: 'video', url: 'https://pbs.twimg.com/media/v1.jpg', alt: undefined },
    ]);
    expect(p.metrics).toEqual({ replies: 2, reposts: 3, likes: 12, views: 1500 });
    expect(p.createdAt).toBe(Date.UTC(2026, 11, 10, 12, 0, 0));
    expect(p.url).toBe('https://x.com/alice_ex/status/1866000000000000001');
  });

  it('shows retweets as the original, marked with the reposter', () => {
    const p = byId('1865000000000000009');
    expect(p.author.handle).toBe('carol_t');
    expect(p.text).toBe('Original thought from Carol');
    expect(p.repostedBy?.handle).toBe('bobsample');
  });

  it('prefers the full note text for long posts', () => {
    expect(byId('1866000000000000005').text).toContain('second paragraph');
  });

  it('attaches quoted posts', () => {
    expect(byId('1866000000000000006').quoted?.text).toBe('Quoted post body');
  });

  it('falls back to the snowflake timestamp when the date is unreadable', () => {
    const t = byId('1866000000000000008').createdAt;
    expect(new Date(t).getUTCFullYear()).toBe(2024);
  });

  it('never throws on junk', () => {
    expect(parseX(HOME, null)).toEqual([]);
    expect(parseX(HOME, { data: { tweet_results: 5 } })).toEqual([]);
    expect(parseX(HOME, [{ tweet_results: { result: { __typename: 'Tweet', legacy: {} } } }])).toEqual([]);
  });
});

describe('X parser: tweet detail', () => {
  const parsed = parseX(DETAIL, fixture('tweet-detail.json'));

  it('marks posts as thread posts in one conversation', () => {
    expect(parsed.map((p) => p.post.id)).toEqual(['1866000000000000001', '1866000000000000010', '1866000000000000011']);
    expect(parsed.every((p) => p.origin === 'thread')).toBe(true);
    expect(new Set(parsed.map((p) => p.post.conversationId))).toEqual(new Set(['1866000000000000001']));
    expect(parsed[2]!.post.inReplyToId).toBe('1866000000000000010');
  });
});
