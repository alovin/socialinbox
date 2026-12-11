// Made-up posts for the theme preview page. Not real people.
import type { ParsedPost, Post } from '../core/model';

const people = [
  ['Maya Chen', 'mayachen'],
  ['Jonas Weber', 'jweber'],
  ['Priya Raman', 'priya_r'],
  ['Design Weekly', 'designweekly'],
  ['Tom Okafor', 'tomokafor'],
  ['Lena Novak', 'lnovak'],
  ['City Transit', 'citytransit'],
  ['Sam Rivera', 'samrivera'],
] as const;

const texts = [
  'Quarterly planning notes are up\nWe moved the review to Thursday so everyone can make it. Agenda is in the doc, add your items by Wednesday.',
  'Shipped the new onboarding flow today 🎉\nConversion is up 12% in the first few hours. Huge thanks to everyone who tested it.',
  'Hot take: most meetings could be a two-line message.',
  '10 layout ideas for dashboards that actually get read\nA thread with examples from teams we talked to this month.',
  'Anyone have a good recipe for sourdough that works in a cold kitchen?',
  'Reading list for the weekend\n1. Systems thinking primer\n2. Notes on writing clearly\n3. A history of the spreadsheet',
  'Service update: Line 4 is running with delays of about 10 minutes due to maintenance near Central.',
  'Finally finished the bookshelf build. Took three weekends and one trip to the emergency hardware store.',
];

export function samplePosts(now = Date.now()): ParsedPost[] {
  const out: ParsedPost[] = [];
  for (let i = 0; i < 24; i++) {
    const [name, handle] = people[i % people.length]!;
    const id = `p${i}`;
    const post: Post = {
      id,
      source: 'preview',
      author: { id: handle, name, handle },
      text: texts[i % texts.length]!,
      createdAt: now - (i + 2) * 47 * 60_000 - (i > 10 ? 86_400_000 * (i - 10) : 0),
      conversationId: id,
      media: i % 5 === 1 ? [{ type: 'image', url: placeholder(i) }] : [],
      metrics: { likes: 10 * i, replies: i, reposts: i % 3 },
      url: '#',
    };
    if (i === 4) post.repostedBy = { id: 'r', name: 'Jonas Weber', handle: 'jweber' };
    out.push({ post, origin: 'timeline' });
  }
  // Replies to the first post, so it shows as a conversation.
  out.push(
    {
      post: {
        ...out[0]!.post,
        id: 'r1',
        author: { id: 'priya_r', name: 'Priya Raman', handle: 'priya_r' },
        text: 'Thursday works for me. I will add the hiring update.',
        createdAt: now - 20 * 60_000,
        inReplyToId: 'p0',
        media: [],
      },
      origin: 'thread',
    },
    {
      post: {
        ...out[0]!.post,
        id: 'r2',
        author: { id: 'mayachen', name: 'Maya Chen', handle: 'mayachen' },
        text: 'Perfect, thanks Priya!',
        createdAt: now - 5 * 60_000,
        inReplyToId: 'r1',
        media: [],
      },
      origin: 'thread',
    },
  );
  return out;
}

function placeholder(i: number): string {
  const hue = (i * 47) % 360;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="260"><defs><linearGradient id="g" x2="1" y2="1"><stop offset="0" stop-color="hsl(${hue} 60% 70%)"/><stop offset="1" stop-color="hsl(${(hue + 60) % 360} 60% 45%)"/></linearGradient></defs><rect width="400" height="260" fill="url(#g)"/></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}
