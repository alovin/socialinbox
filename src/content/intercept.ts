import { PAYLOAD_MSG, READY_MSG, type CaptureSpec, type PayloadMessage } from '../core/capture';

const BUFFER_MAX = 80;

/**
 * Patches fetch and XMLHttpRequest in the page's own world so we can read the
 * JSON the site already downloads. Payloads are buffered and replayed whenever
 * the content script says it is ready, because the two scripts start in no
 * guaranteed order (and the content script restarts when the extension reloads).
 */
export function installInterceptor(win: Window & typeof globalThis, spec: CaptureSpec): void {
  const buffer: PayloadMessage[] = [];
  let ready = false;

  const post = (msg: PayloadMessage) => win.postMessage(msg, win.location.origin);

  const emit = (url: string, body: string) => {
    if (!body) return;
    const msg: PayloadMessage = { type: PAYLOAD_MSG, url, body };
    buffer.push(msg);
    if (buffer.length > BUFFER_MAX) buffer.shift();
    if (ready) post(msg);
  };

  win.addEventListener('message', (e: MessageEvent) => {
    if (e.source !== win || e.data?.type !== READY_MSG) return;
    ready = true;
    for (const msg of buffer) post(msg);
  });

  const absolute = (u: string) => {
    try {
      return new URL(u, win.location.href).href;
    } catch {
      return u;
    }
  };

  // fetch
  const origFetch = win.fetch;
  if (typeof origFetch === 'function') {
    win.fetch = async function (this: unknown, ...args: Parameters<typeof fetch>) {
      const res = await origFetch.apply(this, args);
      try {
        const input = args[0];
        const url =
          res.url || absolute(typeof input === 'string' ? input : input instanceof URL ? input.href : input.url);
        if (spec.capture(url)) {
          res
            .clone()
            .text()
            .then((t) => emit(url, t))
            .catch(() => {});
        }
      } catch {
        // Never break the page.
      }
      return res;
    } as typeof fetch;
  }

  // XMLHttpRequest
  const XHR = win.XMLHttpRequest;
  if (XHR) {
    const urls = new WeakMap<XMLHttpRequest, string>();
    const origOpen = XHR.prototype.open;
    const origSend = XHR.prototype.send;
    XHR.prototype.open = function (this: XMLHttpRequest, ...args: unknown[]) {
      try {
        urls.set(this, absolute(String(args[1])));
      } catch {
        /* ignore */
      }
      return (origOpen as (...a: unknown[]) => void).apply(this, args);
    } as typeof origOpen;
    XHR.prototype.send = function (this: XMLHttpRequest, body?: Document | XMLHttpRequestBodyInit | null) {
      const url = urls.get(this);
      if (url && spec.capture(url)) {
        this.addEventListener('load', () => {
          try {
            const type = this.responseType;
            if (type === '' || type === 'text') emit(url, this.responseText);
            else if (type === 'json') emit(url, JSON.stringify(this.response));
          } catch {
            /* ignore */
          }
        });
      }
      return origSend.call(this, body);
    };
  }
}
