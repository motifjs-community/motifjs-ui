import { describe, expect, it } from 'vitest';
import type { ColorRgba } from '../../parts/color/color-rgba';
import { formatColor, parseColor } from '../../parts/color/colors';
import { contrast, inkOn, isDark, readableOn, shownColors, type Palette } from './readable-colors';

const rgb = (hex: string): ColorRgba => parseColor(hex)!;
const dark: Palette = { background: rgb('#1e1e1e'), ink: rgb('#e6e6e6') };
const hueOf = (color: ColorRgba): number => {
  const [r, g, b] = [color.r / 255, color.g / 255, color.b / 255];
  const max = Math.max(r, g, b);
  const d = max - Math.min(r, g, b);
  const h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return Math.round((h * 60 + 360) % 360);
};

describe('readable colors', () => {
  it('counts contrast as WCAG does, and tells a dark background', () => {
    expect(contrast(rgb('#ffffff'), rgb('#000000'))).toBe(21);
    expect(Math.round(contrast(rgb('#777777'), rgb('#ffffff')) * 100) / 100).toBe(4.48);
    expect([isDark(rgb('#1e1e1e')), isDark(rgb('#1864ab')), isDark(rgb('#f8f9fa')), isDark(rgb('#ffd43b'))]).toEqual([true, true, false, false]);
  });

  it('keeps a color that reads, and gives one that does not the nearest lightness of its hue that does', () => {
    expect(formatColor(readableOn(rgb('#ffd43b'), dark.background))).toBe('#ffd43b');
    const blue = readableOn(rgb('#1864ab'), dark.background);
    expect(contrast(blue, dark.background)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(blue, dark.background)).toBeLessThan(4.7);
    expect(Math.abs(hueOf(blue) - hueOf(rgb('#1864ab')))).toBeLessThanOrEqual(2);
    // On a light fill, a light color goes darker.
    const pale = readableOn(rgb('#dddddd'), rgb('#ffffff'));
    expect(contrast(pale, rgb('#ffffff'))).toBeGreaterThanOrEqual(4.5);
    expect(formatColor(readableOn(rgb('#80808080'), rgb('#ffffff')))).not.toBe('#808080');
  });

  it('shows a run\'s color as it reads on what it stands on, and the text on a highlight in a color that reads on it', () => {
    expect(shownColors({ color: '#5f5f5f' }, dark.background, dark).color).not.toBe('#5f5f5f');
    expect(shownColors({ color: '#ffffff' }, dark.background, dark).color).toBe('#ffffff');
    // On a light cell fill, the writer's dark text reads as it is.
    expect(shownColors({ color: '#333333' }, rgb('#ffffff'), dark).color).toBe('#333333');
    // A highlight keeps its color; the theme's light text on it turns dark, the writer's dark text stays.
    const onYellow = shownColors({ background: '#ffd43b' }, dark.background, dark).color!;
    expect(contrast(rgb(onYellow), rgb('#ffd43b'))).toBeGreaterThanOrEqual(4.5);
    expect(shownColors({ background: '#ffd43b', color: '#1e7e34' }, dark.background, dark).color).not.toBeNull();
    expect(shownColors({ font: 'Georgia' }, dark.background, dark).color).toBeNull();
  });

  it('gives a filled table or cell a text color that reads on its fill, or none where the theme\'s reads', () => {
    const onWhite = inkOn(rgb('#ffffff'), dark)!;
    expect(contrast(rgb(onWhite), rgb('#ffffff'))).toBeGreaterThanOrEqual(4.5);
    expect(inkOn(rgb('#333333'), dark)).toBeNull();
    // On a mid blue the theme's light grey does not read (3.65): the nearest that does, which is near black there.
    expect(contrast(rgb(inkOn(rgb('#1a73e8'), dark)!), rgb('#1a73e8'))).toBeGreaterThanOrEqual(4.5);
  });
});
