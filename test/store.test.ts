import { describe, expect, it, vi } from 'vitest';
import { PostStore } from '../src/core/store';
import { makePost } from './helpers';

describe('PostStore', () => {
  it('keeps timeline posts in arrival order and dedupes', () => {
    const s = new PostStore();
    s.add([
      { post: makePost({ id: 'b' }), origin: 'timeline' },
      { post: makePost({ id: 'a' }), origin: 'timeline' },
    ]);
    s.add([{ post: makePost({ id: 'b', metrics: { likes: 5 } }), origin: 'timeline' }]);
    expect(s.inbox().map((p) => p.id)).toEqual(['b', 'a']);
    expect(s.get('b')?.metrics.likes).toBe(5);
  });

  it('keeps thread posts out of the inbox but in their conversation', () => {
    const s = new PostStore();
    s.add([
      { post: makePost({ id: 'root', conversationId: 'c', createdAt: 1 }), origin: 'timeline' },
      { post: makePost({ id: 'reply', conversationId: 'c', createdAt: 2 }), origin: 'thread' },
    ]);
    expect(s.inbox().map((p) => p.id)).toEqual(['root']);
    expect(s.conversation('c').map((p) => p.id)).toEqual(['root', 'reply']);
  });

  it('does not drop a quoted post when a later copy lacks it', () => {
    const s = new PostStore();
    const quoted = makePost({ id: 'q' });
    s.add([{ post: makePost({ id: 'p', quoted }), origin: 'timeline' }]);
    s.add([{ post: makePost({ id: 'p' }), origin: 'thread' }]);
    expect(s.get('p')?.quoted?.id).toBe('q');
  });

  it('batches notifications', async () => {
    const s = new PostStore();
    const fn = vi.fn();
    s.subscribe(fn);
    s.add([{ post: makePost({ id: '1' }), origin: 'timeline' }]);
    s.add([{ post: makePost({ id: '2' }), origin: 'timeline' }]);
    await Promise.resolve();
    expect(fn).toHaveBeenCalledTimes(1);
  });
});
