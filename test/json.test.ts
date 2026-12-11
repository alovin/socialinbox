import { describe, expect, it } from 'vitest';
import { dig, parseBody, walk } from '../src/core/json';

describe('json helpers', () => {
  it('digs safely', () => {
    expect(dig({ a: [{ b: 1 }] }, 'a', 0, 'b')).toBe(1);
    expect(dig({ a: null }, 'a', 'b')).toBeUndefined();
  });

  it('walks in document order and can prune', () => {
    const seen: string[] = [];
    walk({ a: { id: 1, inner: { id: 2 } }, b: [{ id: 3 }] }, (o, key) => {
      if ('id' in o) seen.push(`${key}:${o.id}`);
      return o.id === 1;
    });
    expect(seen).toEqual(['a:1', 'b:3']);
  });

  it('strips anti-hijacking prefixes and reads newline-delimited JSON', () => {
    expect(parseBody('for (;;);{"x":1}')).toEqual({ x: 1 });
    expect(parseBody('{"a":1}\n{"b":2}\n')).toEqual([{ a: 1 }, { b: 2 }]);
    expect(parseBody('<html>')).toBeUndefined();
  });
});
