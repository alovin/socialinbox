import { loadSettings, saveSettings, themeFor, type Settings } from '../core/settings';
import { sources } from '../sources';
import { themes } from '../themes';

const REPO = 'https://github.com/yatping/socialinbox';

async function main() {
  const app = document.getElementById('app')!;
  let settings: Settings = await loadSettings();

  const render = () => {
    app.replaceChildren();

    const head = el('header', null, el('h1', null, 'SocialInbox'));
    const toggle = el('label', { class: 'switch' });
    const box = el('input', { type: 'checkbox' }) as HTMLInputElement;
    box.checked = settings.enabled;
    box.addEventListener('change', async () => {
      settings = { ...settings, enabled: box.checked };
      await saveSettings({ enabled: settings.enabled });
      render();
    });
    toggle.append(box, el('span', null, settings.enabled ? 'On' : 'Off'));
    head.append(toggle);
    app.append(head);

    const list = el('section', { class: settings.enabled ? '' : 'disabled' });
    for (const source of sources) {
      const select = el('select', { id: `theme-${source.id}` }) as HTMLSelectElement;
      for (const [id, t] of Object.entries(themes)) {
        const opt = el('option', { value: id }, t.name) as HTMLOptionElement;
        opt.selected = themeFor(settings, source.id) === id;
        select.append(opt);
      }
      select.addEventListener('change', async () => {
        settings = { ...settings, themes: { ...settings.themes, [source.id]: select.value } };
        await saveSettings({ themes: settings.themes });
      });
      list.append(el('div', { class: 'row' }, el('label', { for: select.id }, source.name), select));
    }
    app.append(list);

    app.append(
      el(
        'p',
        { class: 'hint' },
        'Press ',
        el('kbd', null, 'Alt'),
        '+',
        el('kbd', null, 'Shift'),
        '+',
        el('kbd', null, 'M'),
        ' on the site to switch between the inbox and the real page.',
      ),
      el('p', { class: 'hint small' }, 'Everything runs in your browser. Nothing is sent anywhere.'),
      el(
        'footer',
        null,
        link(REPO, 'Source code'),
        ' · ',
        link(`${REPO}/issues`, 'Report a problem'),
        ' · ',
        link(`${REPO}/blob/main/LICENSE`, 'MIT'),
        el('span', { class: 'version' }, `v${chrome.runtime.getManifest().version}`),
      ),
    );
  };

  render();
}

function link(href: string, text: string): HTMLElement {
  return el('a', { href, target: '_blank', rel: 'noopener noreferrer' }, text);
}

function el(tag: string, attrs: Record<string, string> | null, ...children: (Node | string)[]): HTMLElement {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs ?? {})) e.setAttribute(k, v);
  e.append(...children);
  return e;
}

void main();
