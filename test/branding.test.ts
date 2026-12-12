import { describe, expect, it } from 'vitest';
import { fitWithin, normalizeBranding } from '../src/core/branding';

const PNG = 'data:image/png;base64,iVBORw0KGgo=';

describe('branding', () => {
  it('keeps PNG data URLs and defaults the tab icon option on', () => {
    expect(normalizeBranding({ logo: PNG, icon: PNG })).toEqual({ logo: PNG, icon: PNG, logoAsIcon: true });
    expect(normalizeBranding(undefined)).toEqual({ logo: undefined, icon: undefined, logoAsIcon: true });
    expect(normalizeBranding({ logoAsIcon: false }).logoAsIcon).toBe(false);
  });

  it('drops anything that is not a PNG data URL', () => {
    const b = normalizeBranding({
      logo: 'data:image/svg+xml;base64,PHN2Zz4=',
      icon: 'https://example.com/logo.png',
    });
    expect(b.logo).toBeUndefined();
    expect(b.icon).toBeUndefined();
    expect(normalizeBranding({ logo: `${PNG}"><script>` }).logo).toBeUndefined();
  });

  it('fits images inside a box without scaling up', () => {
    expect(fitWithin(1200, 300, 480, 96)).toEqual({ width: 384, height: 96 });
    expect(fitWithin(2000, 100, 480, 96)).toEqual({ width: 480, height: 24 });
    expect(fitWithin(100, 40, 480, 96)).toEqual({ width: 100, height: 40 });
    expect(fitWithin(0, 0, 64, 64)).toEqual({ width: 64, height: 64 });
  });
});
