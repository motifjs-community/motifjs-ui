import { describe, expect, it } from 'vitest';
import { OffsetList } from './OffsetList';
import { ScaledOffsets } from './ScaledOffsets';

describe('ScaledOffsets', () => {
  it('scrolls lines that fit where they are', () => {
    const s = new ScaledOffsets(new OffsetList([100, 50, 100]), 120);
    expect([s.scaled, s.room, s.virtualFromScroll(60), s.scrollFromVirtual(60), s.placeOf(2, 60, 60)]).toEqual([false, 250, 60, 60, 150]);
    expect([s.reveal(0, 2), s.reveal(200, 0)]).toEqual([130, 0]);
  });

  it('scales a scroll past its room, the lines in view placed from the scroll position', () => {
    const sizes = new Array<number>(100_000).fill(120);
    const s = new ScaledOffsets(new OffsetList(sizes), 800, 1_000_000);
    expect([s.scaled, s.room, s.total]).toEqual([true, 1_000_000, 12_000_000]);
    // The ends of the scroll are the ends of the whole.
    expect([s.virtualFromScroll(0), s.virtualFromScroll(1_000_000 - 800)]).toEqual([0, 12_000_000 - 800]);
    const half = s.virtualFromScroll((1_000_000 - 800) / 2);
    expect(half).toBeCloseTo((12_000_000 - 800) / 2, 3);
    // The line at the view's start stands at the scroll position.
    const at = Math.floor(half / 120);
    expect(s.placeOf(at, 499_600, half)).toBeCloseTo(499_600 - (half - at * 120), 3);
    expect(s.scrollFromVirtual(s.reveal(0, 99_999))).toBeCloseTo(1_000_000 - 800, 3);
  });
});
