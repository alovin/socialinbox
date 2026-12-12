// Content-script entry (isolated world).
import { DEFAULT_BRANDING, loadBranding, onBrandingChanged } from '../core/branding';
import { parseBody } from '../core/json';
import { DEFAULT_SETTINGS, loadSettings, onSettingsChanged } from '../core/settings';
import { PostStore } from '../core/store';
import { sources } from '../sources';
import { listenForPayloads } from './bridge';
import { Controller } from './controller';

const adapter = sources.find((s) => s.matchHost(location.hostname));

if (adapter) {
  const store = new PostStore();

  listenForPayloads((url, body) => {
    if (!adapter.capture(url)) return;
    const json = parseBody(body);
    if (json === undefined) return;
    try {
      store.add(adapter.parse(url, json));
    } catch (err) {
      console.debug('[socialinbox] parse failed', url, err);
    }
  });

  if (adapter.scanDocument) {
    const scan = () => store.add(adapter.scanDocument!(document));
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', scan, { once: true });
    else scan();
  }

  void Promise.all([loadSettings().catch(() => DEFAULT_SETTINGS), loadBranding().catch(() => DEFAULT_BRANDING)]).then(
    ([settings, branding]) => {
      const controller = new Controller(adapter, store, settings, branding);
      onSettingsChanged((s) => controller.setSettings(s));
      onBrandingChanged((b) => controller.setBranding(b));
    },
  );
}
