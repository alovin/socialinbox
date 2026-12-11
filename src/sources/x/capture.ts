import type { CaptureSpec } from '../../core/capture';

const HOSTS = new Set(['x.com', 'twitter.com', 'mobile.x.com', 'mobile.twitter.com']);

/** GraphQL operations that carry posts. */
const OPERATIONS =
  /\/graphql\/[^/]+\/(HomeTimeline|HomeLatestTimeline|TweetDetail|ListLatestTweetsTimeline|UserTweets|SearchTimeline|Bookmarks|Likes)\b/;

export const xCapture: CaptureSpec = {
  id: 'x',
  matchHost: (hostname) => HOSTS.has(hostname),
  capture: (url) => OPERATIONS.test(url),
};
