import type { Post } from './model';

export interface ViewModel {
  sourceName: string;
  view: 'inbox' | 'thread';
  /** Inbox rows, newest site order. */
  inbox: Post[];
  /** The open conversation, oldest first, when view === 'thread'. */
  thread: Post[];
  /** The post the user opened, used for the thread's subject line. */
  threadRoot?: Post;
  /** True until the first payload arrives. */
  loading: boolean;
  /** Ids of posts the user has opened, rendered as read. */
  readIds: ReadonlySet<string>;
}

export interface ViewActions {
  openPost(post: Post): void;
  back(): void;
  loadMore(): void;
  /** Show the real site (the boss key in reverse). */
  showOriginal(post?: Post): void;
  refresh(): void;
}

/** One look. See docs/adding-a-theme.md. */
export interface Theme {
  id: string;
  /** Shown in the popup, e.g. "Gmail-style". */
  name: string;
  /** Title for the browser tab while the disguise is on. */
  documentTitle(vm: ViewModel): string;
  /** A data: URL used as the tab's favicon. */
  favicon: string;
  /** Build the shell inside the shadow root. Called once per theme switch. */
  mount(root: ShadowRoot, actions: ViewActions): void;
  /** Render the current state. Called often; should keep scroll position. */
  update(vm: ViewModel): void;
  /** Tear down anything mount() created. */
  unmount(): void;
}

export type ThemeFactory = () => Theme;
