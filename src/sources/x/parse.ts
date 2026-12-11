// Pure parser for X (Twitter) GraphQL responses.
import { dig, isObj, num, str, walk } from '../../core/json';
import type { Author, Media, ParsedPost, Post, PostOrigin } from '../../core/model';

const BASE = 'https://x.com';

export function parseX(url: string, json: unknown): ParsedPost[] {
  const origin: PostOrigin = /\/TweetDetail\b/.test(url) ? 'thread' : 'timeline';
  const out: ParsedPost[] = [];
  walk(json, (obj) => {
    if (!('tweet_results' in obj)) return;
    if (obj.promotedMetadata) return true; // skip ads
    const post = parseTweet(dig(obj, 'tweet_results', 'result'));
    if (post) out.push({ post, origin });
    return true;
  });
  return out;
}

function unwrap(result: unknown): Record<string, unknown> | undefined {
  if (!isObj(result)) return undefined;
  if (result.__typename === 'TweetWithVisibilityResults') return unwrap(result.tweet);
  if (result.__typename && result.__typename !== 'Tweet') return undefined; // tombstones, unavailable
  return result;
}

export function parseTweet(raw: unknown, depth = 0): Post | undefined {
  const t = unwrap(raw);
  const legacy = t?.legacy;
  if (!t || !isObj(legacy)) return undefined;

  const author = parseUser(dig(t, 'core', 'user_results', 'result'));
  const id = str(t.rest_id) ?? str(legacy.id_str);
  if (!author || !id) return undefined;

  // A retweet shows as the original post, marked with who reposted it.
  const retweeted = depth === 0 ? parseTweet(dig(legacy, 'retweeted_status_result', 'result'), depth + 1) : undefined;
  if (retweeted) return { ...retweeted, repostedBy: author };

  const media = parseMedia(legacy);
  const note = str(dig(t, 'note_tweet', 'note_tweet_results', 'result', 'text'));
  const text = note ?? cleanText(legacy);
  const quoted = depth === 0 ? parseTweet(dig(t, 'quoted_status_result', 'result'), depth + 1) : undefined;

  return {
    id,
    source: 'x',
    author,
    text,
    createdAt: parseDate(str(legacy.created_at), id),
    conversationId: str(legacy.conversation_id_str) ?? id,
    inReplyToId: str(legacy.in_reply_to_status_id_str),
    media,
    metrics: {
      replies: num(legacy.reply_count),
      reposts: num(legacy.retweet_count),
      likes: num(legacy.favorite_count),
      views: num(dig(t, 'views', 'count')),
    },
    url: `${BASE}/${author.handle}/status/${id}`,
    quoted,
  };
}

function parseUser(u: unknown): Author | undefined {
  if (!isObj(u)) return undefined;
  // X has been moving name/handle/avatar out of `legacy`; read both shapes.
  const name = str(dig(u, 'core', 'name')) ?? str(dig(u, 'legacy', 'name'));
  const handle = str(dig(u, 'core', 'screen_name')) ?? str(dig(u, 'legacy', 'screen_name'));
  const id = str(u.rest_id) ?? handle;
  if (!handle || !id) return undefined;
  const avatar = str(dig(u, 'avatar', 'image_url')) ?? str(dig(u, 'legacy', 'profile_image_url_https'));
  return {
    id,
    name: name || handle,
    handle,
    avatarUrl: avatar?.replace('_normal.', '_bigger.'),
    verified: u.is_blue_verified === true || dig(u, 'legacy', 'verified') === true,
  };
}

function parseMedia(legacy: Record<string, unknown>): Media[] {
  const list = dig(legacy, 'extended_entities', 'media') ?? dig(legacy, 'entities', 'media');
  if (!Array.isArray(list)) return [];
  const out: Media[] = [];
  for (const m of list) {
    const url = str(dig(m, 'media_url_https'));
    if (!url) continue;
    const kind = str(dig(m, 'type'));
    out.push({
      type: kind === 'video' ? 'video' : kind === 'animated_gif' ? 'gif' : 'image',
      url,
      alt: str(dig(m, 'ext_alt_text')),
    });
  }
  return out;
}

/** full_text with media links cut off, t.co links expanded and entities decoded. */
function cleanText(legacy: Record<string, unknown>): string {
  let text = str(legacy.full_text) ?? '';
  const range = legacy.display_text_range;
  if (Array.isArray(range) && range.length === 2) {
    const [start, end] = range.map((n) => num(n) ?? 0) as [number, number];
    // display_text_range counts code points, not UTF-16 units.
    text = [...text].slice(start, end).join('');
  }
  const urls = dig(legacy, 'entities', 'urls');
  if (Array.isArray(urls)) {
    for (const u of urls) {
      const short = str(dig(u, 'url'));
      const expanded = str(dig(u, 'expanded_url'));
      if (short && expanded) text = text.split(short).join(expanded);
    }
  }
  const media = dig(legacy, 'entities', 'media');
  if (Array.isArray(media)) {
    for (const m of media) {
      const short = str(dig(m, 'url'));
      if (short) text = text.split(short).join('');
    }
  }
  return decodeEntities(text).trim();
}

function decodeEntities(s: string): string {
  return s.replace(
    /&(amp|lt|gt|quot|#39);/g,
    (_, e: string) => ({ amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'" })[e]!,
  );
}

const TWITTER_EPOCH = 1288834974657n;

function parseDate(createdAt: string | undefined, id: string): number {
  const parsed = createdAt ? Date.parse(createdAt) : NaN;
  if (Number.isFinite(parsed)) return parsed;
  // Fall back to the timestamp encoded in the snowflake id.
  try {
    return Number((BigInt(id) >> 22n) + TWITTER_EPOCH);
  } catch {
    return 0;
  }
}
