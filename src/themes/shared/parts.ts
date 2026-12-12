// Building blocks both mail themes use for post content.
import { colorFor, initials, statsOf } from '../../core/email';
import type { Author, Media, Post } from '../../core/model';
import { h, icon, richText } from './dom';
import { ICONS } from './icons';

export function avatar(author: Author, cls = 'avatar'): HTMLElement {
  const base = cls.split(' ')[0];
  const fallback = h(
    'span',
    { class: `${cls} ${base}-fallback`, style: `background:${colorFor(author.handle)}` },
    initials(author.name),
  );
  if (!author.avatarUrl) return fallback;
  const img = h('img', { class: cls, src: author.avatarUrl, alt: '', referrerpolicy: 'no-referrer', loading: 'lazy' });
  img.addEventListener('error', () => img.replaceWith(fallback), { once: true });
  return img;
}

/** Post body: text, a forwarded-message block for quotes, attachments and a quiet stats line. */
export function body(
  post: Post,
  cls: { text: string; quote: string; attachments: string; stats?: string },
): HTMLElement {
  const stats = cls.stats ? statsOf(post.metrics) : '';
  return h(
    'div',
    null,
    post.text ? h('div', { class: cls.text }, richText(post.text)) : null,
    post.quoted ? quoteBlock(post.quoted, cls) : null,
    post.media.length ? attachments(post.media, cls.attachments) : null,
    stats ? h('div', { class: cls.stats }, stats) : null,
  );
}

function quoteBlock(q: Post, cls: { text: string; quote: string; attachments: string }): HTMLElement {
  return h(
    'div',
    { class: cls.quote },
    h('div', null, '---------- Forwarded message ---------'),
    h('div', null, 'From: ', h('b', null, q.author.name), ` <@${q.author.handle}>`),
    h('div', null, `Date: ${new Date(q.createdAt).toLocaleString()}`),
    h('br'),
    q.text ? h('div', { class: cls.text }, richText(q.text)) : null,
    q.media.length ? attachments(q.media, cls.attachments) : null,
  );
}

export function attachments(media: Media[], cls: string): HTMLElement {
  return h(
    'div',
    { class: cls },
    media.map((m, i) =>
      h(
        'a',
        { class: `${cls}-item`, href: m.url, target: '_blank', rel: 'noopener noreferrer', title: m.alt ?? '' },
        h('img', { src: m.url, alt: m.alt ?? '', referrerpolicy: 'no-referrer', loading: 'lazy' }),
        h('span', { class: `${cls}-name` }, icon(ICONS.image, 'icon small'), fileName(m, i)),
      ),
    ),
  );
}

/** A plausible attachment file name, e.g. "IMG_0001.jpg". */
export function fileName(m: Media, i: number): string {
  const n = String(i + 1).padStart(4, '0');
  return m.type === 'video' ? `VID_${n}.mp4` : m.type === 'gif' ? `ANIM_${n}.gif` : `IMG_${n}.jpg`;
}

/**
 * The brand area in a theme's top bar: the theme's default mark, or the
 * user's uploaded logo when there is one.
 */
export class LogoSlot {
  readonly el: HTMLElement;
  private shown: string | undefined | null = null;

  constructor(
    cls: string,
    private fallback: () => Node[],
  ) {
    this.el = h('span', { class: cls });
    this.set(undefined);
  }

  set(url: string | undefined): void {
    if (url === this.shown) return;
    this.shown = url;
    this.el.replaceChildren(...(url ? [h('img', { class: 'custom-logo', src: url, alt: 'Logo' })] : this.fallback()));
  }
}
