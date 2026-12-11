// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { PAYLOAD_MSG, READY_MSG, type PayloadMessage } from '../src/core/capture';
import { installInterceptor } from '../src/content/intercept';

const flush = () => new Promise((r) => setTimeout(r, 20));

function setup() {
  const win = window as Window & typeof globalThis;
  // jsdom's postMessage does not deliver same-window messages with a source; emulate the browser.
  win.postMessage = ((data: unknown) =>
    setTimeout(
      () => win.dispatchEvent(new MessageEvent('message', { data, source: win })),
      0,
    )) as typeof win.postMessage;
  win.fetch = (async (input: RequestInfo | URL) =>
    new Response(JSON.stringify({ from: String(input) }), {
      headers: { 'content-type': 'application/json' },
    })) as typeof fetch;
  installInterceptor(win, { id: 't', matchHost: () => true, capture: (u) => u.includes('/feed') });
  const got: PayloadMessage[] = [];
  win.addEventListener('message', (e) => {
    if (e.data?.type === PAYLOAD_MSG) got.push(e.data);
  });
  return { win, got };
}

describe('interceptor', () => {
  it('buffers matching fetch responses until ready, then replays and streams', async () => {
    const { win, got } = setup();
    const res = await win.fetch('/feed?page=1');
    expect(await res.json()).toEqual({ from: '/feed?page=1' }); // page still gets its body
    await win.fetch('/other');
    await flush();
    expect(got).toHaveLength(0);

    win.postMessage({ type: READY_MSG }, win.location.origin);
    await flush();
    expect(got.map((m) => JSON.parse(m.body).from)).toEqual(['/feed?page=1']);

    await win.fetch('/feed?page=2');
    await flush();
    await flush();
    expect(got).toHaveLength(2);
  });
});
