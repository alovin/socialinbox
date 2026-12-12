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

// A Traditional Chinese (Taiwan) feed for Chinese-language promo images (preview `sample=zh`).
const ZH = {
  YIJUN: person('陳怡君', 'yijun.chen'),
  YATING: person('王雅婷', 'yating_w'),
  JIAHAO: person('林家豪', 'jiahao.lin'),
  SHIHAN: person('黃詩涵', 'shihan.h'),
  ZHIMING: person('張志明', 'zhiming.c'),
  CHENGEN: person('李承恩', 'chengen.lee'),
  CAFE: person('巷口咖啡', 'alleycafe.tw'),
  TRANSIT: person('城市交通資訊', 'citytransit.tw'),
  DESIGN: person('設計週報', 'designweekly.tw'),
  TECH: person('科技早報', 'technews.daily'),
};

const ZH_FEED: [Author, string, string[], number][] = [
  [ZH.YIJUN, '上班前先去爬山 ☀️\n五點起床、八點下山，超值得！下週五同一條步道，有人要一起嗎？', ['dawn', 'lake'], 38],
  [ZH.ZHIMING, '新版註冊流程今天上線 🎉\n前幾個小時註冊人數就成長了 12%，謝謝每一位幫忙測試的同事。', [], 52],
  [ZH.DESIGN, '10 個真的有人在看的儀表板設計\n這個月訪問了幾個團隊，附上改版前後對比。', ['grid'], 75],
  [ZH.YATING, '季度規劃會議紀錄已上傳\n檢討會改到週四，請大家週三前補充議程。', [], 96],
  [ZH.TRANSIT, '營運資訊：藍線因站區維修，班距延長約 10 分鐘，請提早出門。', [], 120],
  [ZH.SHIHAN, '書櫃終於組好了\n花了三個週末，還臨時多跑了一趟五金行。', ['shelf'], 160],
  [ZH.JIAHAO, '說句真心話：大部分的會議，兩行字就能講完。', [], 190],
  [ZH.CAFE, '秋季限定咖啡豆到貨\n焦糖、橙皮加一點肉桂，週日前第一杯免費。', ['coffee'], 230],
  [ZH.CHENGEN, '週末書單\n1. 系統思考入門\n2. 如何把文章寫清楚\n3. 試算表簡史', [], 290],
  [ZH.TECH, '本週重點：更快的建置、更小的檔案\n五個改動讓我們的 CI 時間少了一半。', [], 420],
  [ZH.YIJUN, '旅行照片終於整理好了 📸\n兩週、四個城市，拍了太多張門。', ['city', 'dawn'], 520],
  [ZH.ZHIMING, '小技巧：下班前先寫好明天第一件要做的事。', [], 760],
  [ZH.SHIHAN, '陽台的小番茄撐過颱風了 🍅', ['garden'], 1500],
  [ZH.YATING, '無障礙設計工作坊筆記\n最大的改善其實最簡單：標籤、對比和焦點順序。', [], 2100],
  [ZH.JIAHAO, '第一個 10 公里完賽 🏃\n跑得很慢，但超開心。', [], 2600],
];

const ZH_REPLIES: [Author, string, number][] = [
  [ZH.YATING, '好美喔！這是哪一條步道？', 30],
  [ZH.YIJUN, '從北邊停車場出發的稜線環狀步道，大約 6 公里，很好走。', 24],
  [ZH.JIAHAO, '下週五算我一份，我帶咖啡 ☕', 12],
];

export function samplePosts(now = Date.now(), lang: 'en' | 'zh' = 'en'): ParsedPost[] {
  const feed = lang === 'zh' ? ZH_FEED : FEED;
  const replies = lang === 'zh' ? ZH_REPLIES : REPLIES;
  const out: ParsedPost[] = feed.map(([author, text, scenes, ago], i) => ({
    origin: 'timeline',
    post: makePost(`p${i}`, author, text, now - ago * 60_000, scenes, i),
  }));
  out[6]!.post.repostedBy = lang === 'zh' ? ZH.ZHIMING : JONAS;
  out[0]!.post.metrics = { likes: 248, reposts: 12, replies: 3, views: 5400 };
  for (const [i, [author, text, ago]] of replies.entries()) {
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
