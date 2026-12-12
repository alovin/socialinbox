// Renders promo images for social media into store/social/:
// - zh-*: Traditional Chinese (Taiwan), five 1080x1080 squares (Threads,
//   Instagram, Facebook carousel) and one 1600x900 image for X.
// - en-x-*: English, five 1600x900 images for an X launch post and thread.
// UI captures use the made-up sample feeds.
//
// Usage: node scripts/social-assets.mjs   (macOS: uses Google Chrome)
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CHROME = process.env.CHROME_PATH ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const work = path.join(root, 'dist/social-work');
const out = path.join(root, 'store/social');

execFileSync('node', ['scripts/build.mjs'], { cwd: root, stdio: 'ignore' });
execFileSync('node', ['scripts/preview.mjs'], { cwd: root, stdio: 'ignore' });
rmSync(work, { recursive: true, force: true });
mkdirSync(work, { recursive: true });
mkdirSync(out, { recursive: true });

// Headless Chrome sometimes renders a viewport shorter than --window-size,
// leaving a blank strip at the bottom. Fixed-size pages are therefore drawn in
// an iframe with PAD/2 of space above and below, and sips (which always crops
// from the centre) cuts back to exactly width x height.
const PAD = 200;
let frames = 0;
function framed(url, width, height) {
  const wrapper = path.join(work, `frame-${frames++}.html`);
  writeFileSync(
    wrapper,
    `<!DOCTYPE html><html><body style="margin:0;padding-top:${PAD / 2}px">` +
      `<iframe src="${url}" width="${width}" height="${height}" style="border:0;display:block"></iframe></body></html>`,
  );
  return `file://${wrapper}`;
}
function cropTo(png, width, height) {
  execFileSync('sips', ['--cropToHeightWidth', String(height), String(width), png], { stdio: 'ignore' });
}

let shots = 0;
function shoot(url, file, width, height, scale = 1, fixed = false) {
  execFileSync(
    CHROME,
    [
      '--headless=new',
      '--disable-gpu',
      '--hide-scrollbars',
      `--window-size=${width},${fixed ? height + PAD : height}`,
      `--force-device-scale-factor=${scale}`,
      '--virtual-time-budget=2500',
      '--allow-file-access-from-files',
      `--user-data-dir=${path.join(work, `profile-${shots++}`)}`,
      `--screenshot=${file}`,
      fixed ? framed(url, width, height) : url,
    ],
    { stdio: 'ignore' },
  );
  if (!existsSync(file)) throw new Error(`Chrome did not write ${file}`);
  if (fixed) cropTo(file, width * scale, height * scale);
}

const file = (p) => `file://${p}`;
const preview = (q, lang = 'zh') =>
  file(path.join(root, 'dist/preview/index.html')) +
  `?${q}&now=2026-12-09T15:30:00&` +
  (lang === 'zh' ? 'sample=zh&lang=zh-TW' : 'lang=en-US');

// 1. UI captures at 2x.
const ui = {
  inbox: path.join(work, 'ui-inbox.png'),
  thread: path.join(work, 'ui-thread.png'),
  outlook: path.join(work, 'ui-outlook.png'),
};
shoot(preview('theme=gmail-style'), ui.inbox, 1440, 900, 2);
shoot(preview('theme=gmail-style&thread=p0'), ui.thread, 1440, 900, 2);
shoot(preview('theme=outlook-style&thread=p0&logo=demo'), ui.outlook, 1440, 900, 2);
const en = {
  inbox: path.join(work, 'en-inbox.png'),
  thread: path.join(work, 'en-thread.png'),
  outlook: path.join(work, 'en-outlook.png'),
};
shoot(preview('theme=gmail-style', 'en'), en.inbox, 1440, 900, 2);
// Narrower, so the whole window fits beside the text without cutting off message dates.
shoot(preview('theme=gmail-style&thread=p0', 'en'), en.thread, 1100, 980, 2);
shoot(preview('theme=outlook-style&thread=p0&logo=demo', 'en'), en.outlook, 1440, 900, 2);

// 2. Layouts.
const ICON = file(path.join(root, 'static/icons/icon128.png'));
const FONT = `"PingFang TC", "Noto Sans TC", "Microsoft JhengHei", -apple-system, BlinkMacSystemFont, sans-serif`;
const MAIL_FAVICON = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect x="2" y="6" width="28" height="20" rx="3" fill="#1a73e8"/><path d="M4 9l12 9 12-9" fill="none" stroke="#fff" stroke-width="2.5"/></svg>',
)}`;

const base = (
  w,
  h,
  bg,
  body,
  lang = 'zh-Hant',
) => `<!DOCTYPE html><html lang="${lang}"><head><meta charset="utf-8"><style>
* { box-sizing: border-box; margin: 0; }
html, body { width: ${w}px; height: ${h}px; overflow: hidden; }
body { font-family: ${FONT}; background: ${bg}; color: #fff; -webkit-font-smoothing: antialiased; position: relative; }
.glow { position: absolute; border-radius: 50%; filter: blur(100px); opacity: .55; }
h1 { font-size: 68px; line-height: 1.22; font-weight: 600; letter-spacing: 1px; }
p.sub { font-size: 30px; line-height: 1.55; color: rgba(255,255,255,.86); letter-spacing: .5px; }
.window { position: absolute; border-radius: 16px; overflow: hidden; background: #fff;
  box-shadow: 0 40px 90px rgba(8, 12, 40, .5), 0 0 0 1px rgba(255,255,255,.14); }
.chrome { height: 50px; background: #dfe3ea; display: flex; align-items: flex-end; padding: 0 16px; gap: 14px; }
.dots { display: flex; gap: 8px; align-self: center; }
.dots i { width: 13px; height: 13px; border-radius: 50%; display: block; }
.tab { height: 38px; background: #fff; border-radius: 10px 10px 0 0; padding: 0 18px; display: flex; align-items: center; gap: 10px;
  font: 15px -apple-system, ${FONT}; color: #333; min-width: 250px; }
.tab img { width: 17px; height: 17px; }
.shot { display: block; width: 100%; }
.badge { display: inline-flex; align-items: center; gap: 12px; font: 650 24px -apple-system, ${FONT}; color: rgba(255,255,255,.92);
  background: rgba(255,255,255,.13); border: 1px solid rgba(255,255,255,.2); padding: 9px 20px; border-radius: 999px; margin-bottom: 30px; }
.badge img { width: 30px; height: 30px; border-radius: 7px; }
kbd { display: inline-grid; place-items: center; min-width: 110px; height: 110px; padding: 0 30px; border-radius: 22px;
  font: 700 44px -apple-system, sans-serif; color: #1d2340; background: linear-gradient(#fff, #e9ecf5);
  box-shadow: 0 9px 0 #b8bfd6, 0 20px 40px rgba(0,0,0,.3); }
.plus { font: 700 48px -apple-system, sans-serif; color: rgba(255,255,255,.75); margin: 0 20px; }
.pill { display: inline-block; font-size: 26px; padding: 10px 22px; border-radius: 999px; background: rgba(255,255,255,.14);
  border: 1px solid rgba(255,255,255,.22); margin: 0 6px; }
.card { background: rgba(255,255,255,.12); border: 1px solid rgba(255,255,255,.22); border-radius: 26px; padding: 34px 36px; }
.card b { display: block; font-size: 36px; font-weight: 600; margin-bottom: 8px; }
.card span { font-size: 25px; color: rgba(255,255,255,.82); line-height: 1.5; }
.page { position: absolute; right: 44px; top: 40px; font: 600 22px -apple-system, sans-serif; color: rgba(255,255,255,.6); }
html[lang="en"] body { font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", Roboto, sans-serif; }
html[lang="en"] h1 { font-weight: 800; letter-spacing: -1.5px; line-height: 1.08; }
html[lang="en"] p.sub { letter-spacing: 0; }
html[lang="en"] .card { padding: 30px 32px; }
html[lang="en"] .card b { font-size: 29px; font-weight: 700; margin-bottom: 10px; }
html[lang="en"] .card span { font-size: 22px; }
</style></head><body>${body}</body></html>`;

const BG = {
  blue: 'linear-gradient(135deg, #1e3a8a 0%, #2563eb 55%, #38bdf8 100%)',
  indigo: 'linear-gradient(135deg, #312e81 0%, #4f46e5 60%, #818cf8 100%)',
  night: 'linear-gradient(135deg, #0b1023 0%, #1b2559 60%, #3b4cca 100%)',
  teal: 'linear-gradient(135deg, #0f3d5e 0%, #0f6cbd 55%, #2dd4bf 100%)',
  violet: 'linear-gradient(135deg, #2e1065 0%, #6d28d9 55%, #c084fc 100%)',
};
const glows = (a, b) =>
  `<div class="glow" style="width:620px;height:620px;left:-220px;top:-260px;background:${a}"></div>
   <div class="glow" style="width:700px;height:700px;right:-260px;bottom:-300px;background:${b}"></div>`;
const badge = `<div class="badge"><img src="${ICON}">SocialInbox</div>`;
const page = (n) => `<div class="page">${n} / 5</div>`;
const browser = (img, tab, style) => `<div class="window" style="${style}">
  <div class="chrome"><div class="dots"><i style="background:#ff5f57"></i><i style="background:#febc2e"></i><i style="background:#28c840"></i></div>
  <div class="tab"><img src="${MAIL_FAVICON}">${tab}</div></div><img class="shot" src="${file(img)}"></div>`;
const top = (title, sub) =>
  `<div style="position:absolute;left:0;right:0;top:84px;text-align:center;padding:0 70px">${badge}<h1>${title}</h1>
   <p class="sub" style="margin-top:20px">${sub}</p></div>`;

// Square windows sit low and run off the bottom edge, like a peek at the screen.
const SQ_WINDOW = 'left:70px;top:470px;width:1120px';

const images = [
  [
    'zh-1-cover',
    1080,
    1080,
    base(
      1080,
      1080,
      BG.blue,
      glows('#60a5fa', '#22d3ee') +
        page(1) +
        top('把 Threads 和 X<br>偽裝成 Email 收件匣', '上班滑社群，看起來就像在認真回信。') +
        browser(ui.inbox, 'Inbox (15) - Mail', SQ_WINDOW),
    ),
  ],
  [
    'zh-2-thread',
    1080,
    1080,
    base(
      1080,
      1080,
      BG.indigo,
      glows('#a5b4fc', '#f0abfc') +
        page(2) +
        top('留言變成郵件往來', '貼文和留言排成一串信件，<br>照片和影片變成附件。') +
        browser(ui.thread, '上班前先去爬山 ☀️ - Mail', SQ_WINDOW),
    ),
  ],
  [
    'zh-3-bosskey',
    1080,
    1080,
    base(
      1080,
      1080,
      BG.night,
      glows('#6366f1', '#0ea5e9') +
        page(3) +
        `<div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:0 80px">
          ${badge}<h1>一鍵切換<br>老闆經過也不怕</h1>
          <div style="display:flex;align-items:center;margin:70px 0 76px"><kbd>Alt</kbd><span class="plus">+</span><kbd>Shift</kbd><span class="plus">+</span><kbd>M</kbd></div>
          <p class="sub">按一下切回原本的網站，再按一下回到收件匣。<br>連分頁標題和圖示都一起偽裝。</p>
          <p class="sub" style="font-size:24px;margin-top:22px;color:rgba(255,255,255,.62)">Mac 請按 Option ⌥ + Shift ⇧ + M</p></div>`,
    ),
  ],
  [
    'zh-4-logo',
    1080,
    1080,
    base(
      1080,
      1080,
      BG.teal,
      glows('#7dd3fc', '#5eead4') +
        page(4) +
        top('換上公司 Logo<br>看起來更逼真', '兩種信箱介面任你選，<br>還能上傳自己的 Logo。') +
        browser(ui.outlook, '上班前先去爬山 ☀️ - Mail', SQ_WINDOW),
    ),
  ],
  [
    'zh-5-free',
    1080,
    1080,
    base(
      1080,
      1080,
      BG.violet,
      glows('#c4b5fd', '#f0abfc') +
        page(5) +
        `<div style="position:absolute;inset:0;display:flex;flex-direction:column;justify-content:center;padding:0 90px">
          <div style="text-align:center">${badge}<h1>免費・開源・零追蹤</h1></div>
          <div style="display:grid;gap:22px;margin:56px 0 60px">
            <div class="card"><b>🔒 資料不會離開你的電腦</b><span>沒有伺服器、不用註冊帳號，全部在瀏覽器裡完成。</span></div>
            <div class="card"><b>🚫 不蒐集任何資料</b><span>沒有追蹤、沒有廣告，什麼都不會傳出去。</span></div>
            <div class="card"><b>💻 MIT 授權開源</b><span>每一行程式碼都公開在 GitHub 上。</span></div>
          </div>
          <div style="text-align:center"><span class="pill">支援 Chrome 和 Firefox</span><span class="pill">Threads ・ X</span></div>
          <p class="sub" style="text-align:center;margin-top:30px;font-size:27px">github.com/yatping/socialinbox</p></div>`,
    ),
  ],
  [
    'zh-x-banner',
    1600,
    900,
    base(
      1600,
      900,
      BG.blue,
      glows('#60a5fa', '#22d3ee') +
        `<div style="position:absolute;left:100px;top:0;bottom:0;width:560px;display:flex;flex-direction:column;justify-content:center">
          <div>${badge}</div><h1 style="font-size:66px">把 Threads 和 X<br>偽裝成 Email</h1>
          <p class="sub" style="margin-top:24px">Gmail 或 Outlook 風格的收件匣，<br>一鍵切回原本的網站。<br>免費、開源、資料不外流。</p></div>` +
        browser(ui.inbox, 'Inbox (15) - Mail', 'left:730px;top:150px;width:1100px'),
    ),
  ],
];

// English, 16:9 for X: text on the left, the app on the right running off the edge.
const enBase = (bg, body) => base(1600, 900, bg, body, 'en');
const enSide = (title, sub, extra = '') =>
  `<div style="position:absolute;left:96px;top:0;bottom:0;width:600px;display:flex;flex-direction:column;justify-content:center">
    <div>${badge}</div><h1 style="font-size:64px">${title}</h1>
    <p class="sub" style="margin-top:24px;font-size:28px">${sub}</p>${extra}</div>`;
const EN_WINDOW = 'left:760px;top:140px;width:1140px';

images.push(
  [
    'en-x-1-inbox',
    1600,
    900,
    enBase(
      BG.blue,
      glows('#60a5fa', '#22d3ee') +
        enSide(
          'Your social feed, disguised as email',
          'Read Threads and X in a Gmail- or Outlook-style inbox. Free, open source, nothing leaves your browser.',
        ) +
        browser(en.inbox, 'Inbox (22) - Mail', EN_WINDOW),
    ),
  ],
  [
    'en-x-2-thread',
    1600,
    900,
    enBase(
      BG.indigo,
      glows('#a5b4fc', '#f0abfc') +
        enSide(
          'Replies read like an email thread',
          'Every reply becomes a message. Photos and videos become attachments.',
        ) +
        browser(en.thread, 'Sunrise hike before work ☀️ - Mail', 'left:760px;top:110px;width:760px'),
    ),
  ],
  [
    'en-x-3-bosskey',
    1600,
    900,
    enBase(
      BG.night,
      glows('#6366f1', '#0ea5e9') +
        `<div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center">
          ${badge}<h1 style="font-size:76px">One shortcut back to the real site</h1>
          <div style="display:flex;align-items:center;margin:64px 0 64px"><kbd>Alt</kbd><span class="plus">+</span><kbd>Shift</kbd><span class="plus">+</span><kbd>M</kbd></div>
          <p class="sub">Press it again to return to your inbox. The tab title and icon change too.</p>
          <p class="sub" style="font-size:24px;margin-top:14px;color:rgba(255,255,255,.62)">On a Mac: Option ⌥ + Shift ⇧ + M</p></div>`,
    ),
  ],
  [
    'en-x-4-logo',
    1600,
    900,
    enBase(
      BG.teal,
      glows('#7dd3fc', '#5eead4') +
        enSide(
          'Add your<br>company logo',
          'Two mail styles to choose from, and your own logo in the header and the tab.',
        ) +
        browser(en.outlook, 'Sunrise hike before work ☀️ - Mail', EN_WINDOW),
    ),
  ],
  [
    'en-x-5-private',
    1600,
    900,
    enBase(
      BG.violet,
      glows('#c4b5fd', '#f0abfc') +
        `<div style="position:absolute;inset:0;display:flex;flex-direction:column;justify-content:center;padding:0 110px">
          <div style="text-align:center">${badge}<h1 style="font-size:76px">Free. Open source. No tracking.</h1></div>
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:26px;margin:60px 0 54px">
            <div class="card"><b>🔒 Stays on your device</b><span>No servers and no accounts. Everything happens in your browser.</span></div>
            <div class="card"><b>🚫 Collects nothing</b><span>No analytics, no ads. Nothing is ever sent anywhere.</span></div>
            <div class="card"><b>💻 MIT licensed</b><span>Every line of code is on GitHub for you to read.</span></div>
          </div>
          <div style="text-align:center"><span class="pill">Chrome and Firefox</span><span class="pill">Threads · X</span></div>
          <p class="sub" style="text-align:center;margin-top:26px;font-size:27px">github.com/yatping/socialinbox</p></div>`,
    ),
  ],
);

for (const [name, w, h, html] of images) {
  const htmlPath = path.join(work, `${name}.html`);
  writeFileSync(htmlPath, html);
  shoot(file(htmlPath), path.join(out, `${name}.png`), w, h, 1, true);
}
console.log(`Wrote ${images.length} images to ${path.relative(root, out)}/`);
