import { PAYLOAD_MSG, READY_MSG, type PayloadMessage } from '../core/capture';

/** Listen for payloads from the main-world interceptor, then ask it to replay its buffer. */
export function listenForPayloads(onPayload: (url: string, body: string) => void): void {
  window.addEventListener('message', (e: MessageEvent) => {
    if (e.source !== window) return;
    const data = e.data as Partial<PayloadMessage> | undefined;
    if (data?.type !== PAYLOAD_MSG || typeof data.url !== 'string' || typeof data.body !== 'string') return;
    onPayload(data.url, data.body);
  });
  window.postMessage({ type: READY_MSG }, location.origin);
}
