// The normalized model shared by every source and theme.
// Sources produce these; themes only ever see these.

export interface Author {
  /** Stable id on the source site. */
  id: string;
  /** Display name, e.g. "Ada Lovelace". */
  name: string;
  /** Handle without the leading @, e.g. "ada". */
  handle: string;
  avatarUrl?: string;
  verified?: boolean;
}

export interface Media {
  type: 'image' | 'video' | 'gif';
  /** A still image URL (the poster frame for videos). */
  url: string;
  alt?: string;
}

export interface Metrics {
  replies?: number;
  reposts?: number;
  likes?: number;
  views?: number;
}

export interface Post {
  /** Unique within the source. */
  id: string;
  /** Which source produced this post, e.g. "x". */
  source: string;
  author: Author;
  /** Plain text body. */
  text: string;
  /** Milliseconds since the epoch. */
  createdAt: number;
  /** Posts sharing a conversationId form one thread (one "email conversation"). */
  conversationId: string;
  inReplyToId?: string;
  media: Media[];
  metrics: Metrics;
  /** Link to the post on the real site. */
  url: string;
  /** If this is a repost, who reposted it. */
  repostedBy?: Author;
  /** A quoted post, shown like a forwarded message. */
  quoted?: Post;
}

/** Where a post came from in the page, which decides whether it shows in the inbox. */
export type PostOrigin = 'timeline' | 'thread';

export interface ParsedPost {
  post: Post;
  origin: PostOrigin;
}
