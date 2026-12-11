import type { ParsedPost, Post } from './model';

type Listener = () => void;

/**
 * Holds every post seen on the page, deduplicated by id.
 * Timeline posts are kept in arrival order for the inbox; thread posts are
 * only reachable through their conversation.
 */
export class PostStore {
  private posts = new Map<string, Post>();
  private inboxIds: string[] = [];
  private inboxSet = new Set<string>();
  private listeners = new Set<Listener>();
  private pending = false;

  add(items: ParsedPost[]): void {
    if (items.length === 0) return;
    for (const { post, origin } of items) {
      const existing = this.posts.get(post.id);
      // Later payloads can carry fresher metrics; keep the newest copy but
      // never lose a quoted post or repost info we already had.
      this.posts.set(post.id, existing ? mergePost(existing, post) : post);
      if (origin === 'timeline' && !this.inboxSet.has(post.id)) {
        this.inboxSet.add(post.id);
        this.inboxIds.push(post.id);
      }
    }
    this.emit();
  }

  get(id: string): Post | undefined {
    return this.posts.get(id);
  }

  /** Inbox posts, in the order the site showed them. */
  inbox(): Post[] {
    return this.inboxIds.map((id) => this.posts.get(id)).filter((p): p is Post => !!p);
  }

  /** Every known post in a conversation, oldest first. */
  conversation(conversationId: string): Post[] {
    return [...this.posts.values()]
      .filter((p) => p.conversationId === conversationId)
      .sort((a, b) => a.createdAt - b.createdAt || a.id.localeCompare(b.id));
  }

  get size(): number {
    return this.posts.size;
  }

  clear(): void {
    this.posts.clear();
    this.inboxIds = [];
    this.inboxSet.clear();
    this.emit();
  }

  subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  /** Batches bursts of payloads into one notification per microtask. */
  private emit(): void {
    if (this.pending) return;
    this.pending = true;
    queueMicrotask(() => {
      this.pending = false;
      for (const l of this.listeners) l();
    });
  }
}

function mergePost(old: Post, next: Post): Post {
  return {
    ...old,
    ...next,
    repostedBy: next.repostedBy ?? old.repostedBy,
    quoted: next.quoted ?? old.quoted,
    media: next.media.length ? next.media : old.media,
  };
}
