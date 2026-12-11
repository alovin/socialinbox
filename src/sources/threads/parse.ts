// Pure parser for Threads GraphQL responses and server-rendered page data.
import { dig, isObj, num, str, walk } from '../../core/json';
import type { Author, Media, ParsedPost, Post, PostOrigin } from '../../core/model';

const BASE = 'https://www.threads.com';

/**
 * Threads sends every query to one endpoint, so the payload itself tells us
 * what it is: a post page has `containing_thread`/`reply_threads`; feeds,
 * profiles and search results have lists of `thread_items`.
 */
export function parseThreads(_url: string, json: unknown): ParsedPost[] {
  const out: ParsedPost[] = [];
  const seen = new Set<string>();
  const push = (post: Post, origin: PostOrigin) => {
    if (seen.has(post.id)) return;
    seen.add(post.id);
    out.push({ post, origin });
  };

  walk(json, (obj) => {
    if (isObj(obj.containing_thread) || Array.isArray(obj.reply_threads)) {
      const main = threadItems(obj.containing_thread);
      const conversationId = main[0]?.id;
      for (const p of main) push({ ...p, conversationId: conversationId ?? p.id }, 'thread');
      const replies = Array.isArray(obj.reply_threads) ? obj.reply_threads : [];
      for (const t of replies) {
        for (const p of threadItems(t)) push({ ...p, conversationId: conversationId ?? p.id }, 'thread');
      }
      return true;
    }
    if (Array.isArray(obj.thread_items)) {
      const items = threadItems(obj);
      const conversationId = items[0]?.id;
      for (const p of items) push({ ...p, conversationId: conversationId ?? p.id }, 'timeline');
      return true;
    }
  });
  return out;
}

/** Read the feed data Threads embeds in `<script type="application/json">` tags at load. */
export function scanThreadsDocument(doc: Document): ParsedPost[] {
  const out: ParsedPost[] = [];
  for (const script of doc.querySelectorAll('script[type="application/json"]')) {
    const text = script.textContent ?? '';
    if (!text.includes('thread_items')) continue;
    try {
      out.push(...parseThreads('', JSON.parse(text)));
    } catch {
      // Not JSON after all; skip.
    }
  }
  return out;
}

function threadItems(thread: unknown): Post[] {
  const items = dig(thread, 'thread_items');
  if (!Array.isArray(items)) return [];
  return items.map((i) => parsePost(dig(i, 'post'))).filter((p): p is Post => !!p);
}

export function parsePost(raw: unknown, depth = 0): Post | undefined {
  if (!isObj(raw)) return undefined;
  const author = parseUser(raw.user);
  const id = str(raw.code) ?? str(raw.pk);
  if (!author || !id) return undefined;

  const info = raw.text_post_app_info;
  // A repost shows as the original, marked with who reposted it.
  const reposted = depth === 0 ? parsePost(dig(info, 'share_info', 'reposted_post'), depth + 1) : undefined;
  if (reposted) return { ...reposted, repostedBy: author };

  const quoted = depth === 0 ? parsePost(dig(info, 'share_info', 'quoted_post'), depth + 1) : undefined;
  const takenAt = num(raw.taken_at);

  return {
    id,
    source: 'threads',
    author,
    text: (str(dig(raw, 'caption', 'text')) ?? '').trim(),
    createdAt: takenAt ? takenAt * 1000 : 0,
    conversationId: id,
    media: parseMedia(raw),
    metrics: {
      likes: num(raw.like_count),
      replies: num(dig(info, 'direct_reply_count')),
      reposts: num(dig(info, 'repost_count')),
    },
    url: `${BASE}/@${author.handle}/post/${id}`,
    quoted,
  };
}

function parseUser(u: unknown): Author | undefined {
  if (!isObj(u)) return undefined;
  const handle = str(u.username);
  if (!handle) return undefined;
  return {
    id: str(u.pk) ?? str(u.id) ?? handle,
    name: str(u.full_name) || handle,
    handle,
    avatarUrl: str(u.profile_pic_url),
    verified: u.is_verified === true,
  };
}

function parseMedia(raw: Record<string, unknown>): Media[] {
  const alt = str(raw.accessibility_caption);
  const carousel = raw.carousel_media;
  const parts = Array.isArray(carousel) && carousel.length ? carousel : [raw];
  const out: Media[] = [];
  for (const m of parts) {
    const url = str(dig(m, 'image_versions2', 'candidates', 0, 'url'));
    if (!url) continue;
    const videos = dig(m, 'video_versions');
    out.push({ type: Array.isArray(videos) && videos.length ? 'video' : 'image', url, alt: parts.length === 1 ? alt : undefined });
  }
  return out;
}
