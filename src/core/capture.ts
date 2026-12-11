/**
 * The part of a source that runs in the page's main world: which hostnames it
 * owns and which network responses to capture. Kept separate from the parser
 * so the main-world script stays tiny.
 */
export interface CaptureSpec {
  id: string;
  matchHost(hostname: string): boolean;
  capture(url: string): boolean;
}

/** Messages between the main-world interceptor and the content script. */
export const PAYLOAD_MSG = 'socialinbox:payload';
export const READY_MSG = 'socialinbox:ready';

export interface PayloadMessage {
  type: typeof PAYLOAD_MSG;
  url: string;
  body: string;
}
