import { describe, expect, it } from 'vitest';
import { initials, relative, shortDate, snippetOf, statsOf, subjectOf } from '../src/core/email';
import { makePost } from './helpers';

describe('email mapping', () => {
  it('uses the first line as the subject and the rest as the snippet', () => {
    const p = makePost({ text: 'Big news today\n\nWe shipped the thing.\nMore soon.' });
    expect(subjectOf(p)).toBe('Big news today');
    expect(snippetOf(p)).toBe('We shipped the thing. More soon.');
  });

  it('truncates long first lines and continues in the snippet', () => {
    const long = 'word '.repeat(40).trim();
    const p = makePost({ text: long });
    const subject = subjectOf(p);
    expect(subject.endsWith('…')).toBe(true);
    expect([...subject].length).toBeLessThanOrEqual(90);
    // The snippet picks up exactly where the subject was cut.
    expect(`${subject.slice(0, -1)} ${snippetOf(p)}`).toBe(long);
  });

  it('describes media-only posts', () => {
    const p = makePost({ text: '', media: [{ type: 'image', url: 'x' }] });
    expect(subjectOf(p)).toBe('Photo from Ada Lovelace');
  });

  it('formats dates like a mail client', () => {
    const now = new Date(2026, 11, 11, 18, 0).getTime();
    expect(shortDate(new Date(2026, 11, 11, 9, 5).getTime(), now)).toMatch(/9:05/);
    expect(shortDate(new Date(2026, 2, 3).getTime(), now)).toMatch(/3/);
    expect(relative(now - 2 * 3600_000, now)).toBe('2 hours ago');
    expect(relative(now - 1000, now)).toBe('just now');
  });

  it('formats stats as a quiet metadata line', () => {
    // Compact numbers follow the user's locale ("1.5K" in en-US, "1.5k" in en-GB).
    expect(statsOf({ likes: 171, reposts: 6, replies: 1, views: 1500 })).toMatch(
      /^171 likes · 6 reposts · 1 reply · 1\.5K views$/i,
    );
    expect(statsOf({ likes: 1, reposts: 0 })).toBe('1 like');
    expect(statsOf({})).toBe('');
  });

  it('makes initials', () => {
    expect(initials('Ada Lovelace')).toBe('AL');
    expect(initials('ada')).toBe('A');
    expect(initials('')).toBe('?');
  });
});
