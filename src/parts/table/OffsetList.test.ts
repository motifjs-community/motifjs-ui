import { describe, expect, it } from 'vitest';
import { OffsetList } from './OffsetList';

describe('OffsetList', () => {
  it('places lines of their sizes and finds the ones a stretch covers', () => {
    const list = new OffsetList([100, 50, 0, 200, 80]);
    expect([list.count, list.total, list.offsetOf(3), list.sizeOf(3), list.offsetOf(9)]).toEqual([5, 430, 150, 200, 430]);
    // The line that starts at an offset, a line of no size skipped; before the start the first, past the end the last.
    expect([list.indexAt(0), list.indexAt(99), list.indexAt(100), list.indexAt(150), list.indexAt(-5), list.indexAt(1000)]).toEqual([0, 0, 1, 3, 0, 4]);
    expect(list.range(120, 100)).toEqual({ first: 1, end: 4 });
    expect(list.range(120, 100, 1)).toEqual({ first: 0, end: 5 });
    expect(list.range(0, 0)).toEqual({ first: 0, end: 1 });
    expect(new OffsetList([]).range(0, 500)).toEqual({ first: 0, end: 0 });
  });
});
