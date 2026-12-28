import { afterEach, expect, it, vi } from 'vitest';
import { framesPassed } from './frames-passed';

afterEach(() => void vi.restoreAllMocks());

/** What `frames` calls, `ms` apart, add up to. */
function total(frames: number, ms: number): number {
  let now = 1000;
  vi.spyOn(performance, 'now').mockImplementation(() => now);
  const passed = framesPassed();
  let sum = passed();
  for (let i = 1; i < frames; i++) {
    now += ms;
    sum += passed();
  }
  return sum;
}

it('counts the same number of frames in a second at 60, 144 and 15 frames a second', () => {
  expect(total(61, 1000 / 60)).toBeCloseTo(61);
  expect(total(145, 1000 / 144)).toBeCloseTo(61);
  expect(total(16, 1000 / 15)).toBeCloseTo(61);
});

it('a stall counts as six frames at most', () => {
  expect(total(2, 3000)).toBeCloseTo(7);
});
