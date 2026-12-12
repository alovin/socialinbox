// Made-up posts for the theme preview page and store screenshots. Not real people.
import type { Author, ParsedPost, Post } from '../core/model';

const person = (name: string, handle: string): Author => ({ id: handle, name, handle });

const MAYA = person('Maya Chen', 'mayachen');
const JONAS = person('Jonas Weber', 'jweber');
const PRIYA = person('Priya Raman', 'priya_r');
const TOM = person('Tom Okafor', 'tomokafor');
const LENA = person('Lena Novak', 'lnovak');
const SAM = person('Sam Rivera', 'samrivera');
const AIKO = person('Aiko Tanaka', 'aiko.t');
const NOAH = person('Noah Brooks', 'noahbrooks');
const ELENA = person('Elena Petrova', 'elenap');
const RAVI = person('Ravi Shah', 'ravishah');
const DESIGN = person('Design Weekly', 'designweekly');
const TRANSIT = person('City Transit', 'citytransit');
const COFFEE = person('Corner Coffee Co.', 'cornercoffee');
const DEVNEWS = person('Dev Digest', 'devdigest');

/** [author, text, image scenes, minutes ago] in feed order. */
const FEED: [Author, string, string[], number][] = [
  [
    MAYA,
    'Sunrise hike before work ☀️\nUp at 5, back by 8. Worth every minute. Same trail next Friday if anyone wants to join.',
    ['dawn', 'lake'],
    38,
  ],
  [
    JONAS,
    'Shipped the new onboarding flow today 🎉\nSign-ups are up 12% in the first few hours. Huge thanks to everyone who tested it.',
    [],
    52,
  ],
  [
    DESIGN,
    '10 dashboard layouts that actually get read\nExamples from teams we talked to this month, with before and after.',
    ['grid'],
    75,
  ],
  [
    PRIYA,
    'Quarterly planning notes are up\nReview moved to Thursday so everyone can make it. Add your items by Wednesday.',
    [],
    96,
  ],
  [TRANSIT, 'Service update: Line 4 is running about 10 minutes late due to maintenance near Central.', [], 120],
  [
    AIKO,
    'Finally finished the bookshelf build\nThree weekends and one emergency trip to the hardware store.',
    ['shelf'],
    160,
  ],
  [TOM, 'Hot take: most meetings could be a two-line message.', [], 190],
  [
    COFFEE,
    'New seasonal blend is in\nCaramel, orange peel and a little cinnamon. First cup is on us until Sunday.',
    ['coffee'],
    230,
  ],
  [
    NOAH,
    'Reading list for the weekend\n1. A systems thinking primer\n2. Notes on writing clearly\n3. A short history of the spreadsheet',
    [],
    290,
  ],
  [LENA, 'Anyone have a sourdough recipe that works in a cold kitchen?', [], 340],
  [DEVNEWS, 'This week: faster builds, smaller bundles\nFive changes that cut our CI time in half.', [], 420],
  [
    ELENA,
    'Trip photos are finally sorted 📸\nTwo weeks, four cities, far too many pictures of doors.',
    ['city', 'dawn'],
    520,
  ],
  [SAM, 'Started a small book club at the office\nFirst pick is short and funny. Lunch on Thursdays.', [], 640],
  [RAVI, 'Tiny productivity trick: write tomorrow’s first task before you log off today.', [], 760],
  [MAYA, 'Garden update: the tomatoes survived the storm 🍅', ['garden'], 1500],
  [
    JONAS,
    'We’re hiring two frontend engineers\nRemote friendly, small team, interesting problems. DM me for details.',
    [],
    1700,
  ],
  [
    PRIYA,
    'Notes from the accessibility workshop\nThe biggest wins were the simplest: labels, contrast and focus order.',
    [],
    2100,
  ],
  [TOM, 'Bike to work day was a success\n42 people joined this year, up from 15.', ['city'], 2600],
  [AIKO, 'Recipe swap this Friday\nBring a dish and the recipe card. Desserts very welcome.', [], 3100],
  [DESIGN, 'Color palettes for calm interfaces\nEight palettes with contrast ratios already checked.', ['grid'], 4300],
  [NOAH, 'Moved the team retro to Monday\nSame time, same room. Snacks provided.', [], 5600],
  [ELENA, 'First 10k done 🏃‍♀️\nSlow, steady and very happy about it.', [], 7200],
];

/** Replies to the first post, so it opens as a conversation. */
const REPLIES: [Author, string, number][] = [
  [PRIYA, 'These are gorgeous! Which trail is this?', 30],
  [MAYA, 'The ridge loop from the north car park. About 6 km, easy going.', 24],
  [TOM, 'Count me in for next Friday. I’ll bring coffee ☕', 12],
];

export function samplePosts(now = Date.now()): ParsedPost[] {
  const out: ParsedPost[] = FEED.map(([author, text, scenes, ago], i) => ({
    origin: 'timeline',
    post: makePost(`p${i}`, author, text, now - ago * 60_000, scenes, i),
  }));
  out[6]!.post.repostedBy = JONAS;
  out[0]!.post.metrics = { likes: 248, reposts: 12, replies: 3, views: 5400 };
  for (const [i, [author, text, ago]] of REPLIES.entries()) {
    out.push({
      origin: 'thread',
      post: {
        ...makePost(`r${i}`, author, text, now - ago * 60_000, [], i),
        conversationId: 'p0',
        inReplyToId: 'p0',
        metrics: { likes: [18, 9, 4][i], replies: i === 0 ? 1 : 0 },
      },
    });
  }
  return out;
}

function makePost(id: string, author: Author, text: string, createdAt: number, scenes: string[], i: number): Post {
  return {
    id,
    source: 'preview',
    author,
    text,
    createdAt,
    conversationId: id,
    media: scenes.map((s) => ({ type: 'image', url: scene(s) })),
    metrics: { likes: 12 * (i + 1), replies: i % 4, reposts: i % 3 },
    url: '#',
  };
}

/** Simple illustrated "photos" so attachments look like pictures, not placeholders. */
function scene(kind: string): string {
  const palettes: Record<string, [string, string, string, string]> = {
    dawn: ['#ffb37b', '#ffd9a8', '#6a7fb3', '#3f4f80'],
    lake: ['#8ec5fc', '#e0f2ff', '#4f8a8b', '#2d5d63'],
    city: ['#a18cd1', '#fbc2eb', '#5b5f97', '#383a6b'],
    garden: ['#d4fc79', '#96e6a1', '#3f8f4f', '#22603a'],
    coffee: ['#e6b980', '#eacda3', '#8d5b3e', '#5a3825'],
    shelf: ['#f6d365', '#fda085', '#9c6b4e', '#6b4430'],
    grid: ['#c2e9fb', '#a1c4fd', '#5470c6', '#34478f'],
  };
  const [sky1, sky2, hill1, hill2] = palettes[kind] ?? palettes.dawn!;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="300" viewBox="0 0 480 300">
<defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky1}"/><stop offset="1" stop-color="${sky2}"/></linearGradient></defs>
<rect width="480" height="300" fill="url(#s)"/>
<circle cx="340" cy="110" r="38" fill="#fff" opacity=".75"/>
<path d="M0 210 L90 140 L170 195 L260 120 L360 200 L480 150 V300 H0Z" fill="${hill1}"/>
<path d="M0 250 L120 200 L230 245 L340 205 L480 240 V300 H0Z" fill="${hill2}"/>
</svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}
