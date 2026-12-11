import type { ParsedPost, Post } from './model';

/**
 * Everything SocialInbox knows about one website.
 * See docs/adding-a-source.md.
 */
export interface SourceAdapter {
  /** Short stable id, used in settings and on posts, e.g. "x". */
  id: string;
  /** Human name for the popup, e.g. "X (Twitter)". */
  name: string;
  /** Does this adapter handle the given hostname? */
  matchHost(hostname: string): boolean;
  /** Should the interceptor capture this request's JSON response? Runs in the page. */
  capture(url: string): boolean;
  /** Turn one captured JSON payload into posts. Pure; must never throw on odd shapes. */
  parse(url: string, json: unknown): ParsedPost[];
  /** Read data the page embedded in its HTML at load time. */
  scanDocument?(doc: Document): ParsedPost[];
  /** Make the real site show this post's thread, so it fetches the replies. */
  openThread(post: Post): void;
  /** Return the real site to where it was before openThread. */
  closeThread(): void;
  /** Ask the real site for older posts (usually by scrolling it). */
  loadMore(): void;
  /**
   * The conversation the real site is currently showing, if any, read from
   * the URL. Lets a page load on a post's URL open straight into that thread.
   */
  currentThread?(location: Location): string | undefined;
}
