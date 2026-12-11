import type { Post } from '../src/core/model';

export function makePost(over: Partial<Post> = {}): Post {
  return {
    id: '1',
    source: 'test',
    author: { id: 'u1', name: 'Ada Lovelace', handle: 'ada' },
    text: 'Hello world',
    createdAt: Date.UTC(2026, 11, 10, 12, 0),
    conversationId: over.id ?? '1',
    media: [],
    metrics: {},
    url: 'https://example.com/1',
    ...over,
  };
}
