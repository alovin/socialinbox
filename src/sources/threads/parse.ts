// Pure parser for Threads GraphQL responses and server-rendered page data.
import { dig, isObj, num, str, walk } from '../../core/json';
import type { Author, Media, ParsedPost, Post, PostOrigin } from '../../core/model';

const BASE = 'https://www.threads.com';

/**
 * Threads sends every query to one endpoint, so the payload itself tells us
 * what it is:
 * - a post page sends the post as `data.media`, and its replies in another
 *   response under `media.text_post_app_info.direct_replies` (plus
 *   `self_thread` and `pinned_replies`);
 * - older post pages used `containing_thread` / `reply_threads`;
 * - feeds, profiles and search results have lists of `thread_items`;
 * - `relatedPosts` are suggestions under a post and are skipped.
 *
 * Conversations are keyed by the root post's numeric `pk`, because reply
 * payloads only name the root by pk, never by its URL code.
 */
export function parseThreads(_url: string, json: unknown): ParsedPost[] {
  const out: ParsedPost[] = [];
  const seen = new Set<string>();
  const push = (post: Post, origin: PostOrigin) => {
    if (seen.has(post.id)) return;
    seen.add(post.id);
    out.push({ post, origin });
  };

  walk(json, (obj, key) => {
    if (key === 'relatedPosts') return true;

    if (isObj(obj.containing_thread) || Array.isArray(obj.reply_threads)) {
      const main = threadItems(obj.containing_thread);
      const conv = main[0]?.pk;
      for (const p of main) push(withConv(p, conv), 'thread');
      const replies = Array.isArray(obj.reply_threads) ? obj.reply_threads : [];
      for (const t of replies) for (const p of threadItems(t)) push(withConv(p, conv), 'thread');
      return true;
    }

    const info = obj.text_post_app_info;
    const replyLists = REPLY_KEYS.map((k) => dig(info, k)).filter((v) => v !== undefined && v !== null);
    if (replyLists.length) {
      const conv = pkOf(obj);
      const root = looksLikePost(obj) ? parsePost(obj) : undefined;
      if (root) push({ ...root, conversationId: conv ?? root.conversationId }, 'thread');
      for (const list of replyLists) {
        walk(list, (o) => {
          if (!looksLikePost(o)) return;
          const p = parsePost(o);
          if (p) push({ ...p, conversationId: conv ?? p.conversationId }, 'thread');
          return true;
        });
      }
      return true;
    }

    if (key === 'media' && looksLikePost(obj)) {
      const p = parsePost(obj);
      if (p) push(p, 'thread');
      return true;
    }

    if (Array.isArray(obj.thread_items)) {
      const items = threadItems(obj);
      const conv = items[0]?.pk;
      for (const p of items) push(withConv(p, conv), 'timeline');
      return true;
    }
  });
  return out;
}

const REPLY_KEYS = ['self_thread', 'pinned_replies', 'direct_replies'];

function withConv({ post }: { post: Post }, conv: string | undefined): Post {
  return conv ? { ...post, conversationId: conv } : post;
}

/** The numeric post id: `pk`, or the part of `id` ("pk_userid") before the underscore. */
function pkOf(raw: Record<string, unknown>): string | undefined {
  return str(raw.pk) ?? str(raw.id)?.split('_')[0];
}

function looksLikePost(o: Record<string, unknown>): boolean {
  return (
    typeof dig(o, 'user', 'username') === 'string' &&
    (o.code !== undefined || o.pk !== undefined) &&
    o.taken_at !== undefined
  );
}

/** Read the feed data Threads embeds in `<script type="application/json">` tags at load. */
export function scanThreadsDocument(doc: Document): ParsedPost[] {
  const out: ParsedPost[] = [];
  for (const script of doc.querySelectorAll('script[type="application/json"]')) {
    const text = script.textContent ?? '';
    // Feeds embed `thread_items`; post pages embed `data.media` with replies.
    // Every post object carries `text_post_app_info`, so look for that.
    if (!text.includes('text_post_app_info')) continue;
    try {
      out.push(...parseThreads('', JSON.parse(text)));
    } catch {
      // Not JSON after all; skip.
    }
  }
  return out;
}

function threadItems(thread: unknown): { post: Post; pk: string }[] {
  const items = dig(thread, 'thread_items');
  if (!Array.isArray(items)) return [];
  const out: { post: Post; pk: string }[] = [];
  for (const i of items) {
    const raw = dig(i, 'post');
    const post = parsePost(raw);
    if (post && isObj(raw)) out.push({ post, pk: pkOf(raw) ?? post.id });
  }
  return out;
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
    conversationId: pkOf(raw) ?? id,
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
    out.push({
      type: Array.isArray(videos) && videos.length ? 'video' : 'image',
      url,
      alt: parts.length === 1 ? alt : undefined,
    });
  }
  return out;
}
