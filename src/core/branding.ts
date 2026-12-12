// The user's own logo, shown in place of the generic "Mail" mark.
// Kept in chrome.storage.local: images are too big for sync storage.

export interface Branding {
  /** PNG data URL, at most LOGO_MAX in size. */
  logo?: string;
  /** Square PNG data URL for the tab icon. */
  icon?: string;
  /** Use `icon` as the tab's favicon while the inbox is showing. */
  logoAsIcon: boolean;
}

export const DEFAULT_BRANDING: Branding = { logoAsIcon: true };
export const LOGO_MAX = { width: 480, height: 96 };
export const ICON_SIZE = 64;

const KEY = 'branding';
const PNG_DATA_URL = /^data:image\/png;base64,[A-Za-z0-9+/=]+$/;

export async function loadBranding(): Promise<Branding> {
  const raw = await chrome.storage.local.get(KEY);
  return normalizeBranding(raw[KEY]);
}

export async function saveBranding(branding: Branding): Promise<void> {
  await chrome.storage.local.set({ [KEY]: branding });
}

export function onBrandingChanged(cb: (b: Branding) => void): void {
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === 'local' && changes[KEY]) cb(normalizeBranding(changes[KEY].newValue));
  });
}

/** Accept only PNG data URLs (what the popup produces), so nothing else can reach the page. */
export function normalizeBranding(raw: unknown): Branding {
  const v = (typeof raw === 'object' && raw !== null ? raw : {}) as Record<string, unknown>;
  const png = (x: unknown) => (typeof x === 'string' && PNG_DATA_URL.test(x) ? x : undefined);
  return {
    logo: png(v.logo),
    icon: png(v.icon),
    logoAsIcon: typeof v.logoAsIcon === 'boolean' ? v.logoAsIcon : DEFAULT_BRANDING.logoAsIcon,
  };
}

/** Scale (width, height) down to fit inside (maxW, maxH), keeping the aspect ratio. Never scales up. */
export function fitWithin(
  width: number,
  height: number,
  maxW: number,
  maxH: number,
): { width: number; height: number } {
  if (width <= 0 || height <= 0) return { width: maxW, height: maxH };
  const scale = Math.min(1, maxW / width, maxH / height);
  return { width: Math.max(1, Math.round(width * scale)), height: Math.max(1, Math.round(height * scale)) };
}
