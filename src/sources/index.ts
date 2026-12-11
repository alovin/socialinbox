import type { SourceAdapter } from '../core/adapter';
import { threadsAdapter } from './threads/adapter';
import { xAdapter } from './x/adapter';

/** Every source. Add new ones here and in ./captures.ts. */
export const sources: SourceAdapter[] = [threadsAdapter, xAdapter];
