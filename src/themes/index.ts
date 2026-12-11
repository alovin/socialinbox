import type { ThemeFactory } from '../core/theme';
import { GmailStyleTheme } from './gmail-style/theme';

/** Every theme, keyed by id. The first one is the default. */
export const themes: Record<string, { name: string; create: ThemeFactory }> = {
  'gmail-style': { name: 'Gmail-style', create: () => new GmailStyleTheme() },
};
