import type { ComponentBase } from '@motifx/core';
import { boxOf, measure, onLayout } from './measure';
import { put } from './part-writes';

/**
 * Marks `scroller` with `data-scrolls` while its content overflows it, so that its styles keep a scroll at its edge from
 * passing to the page (`overscroll-behavior: contain`) only then. The value names the ways it overflows, `x`, `y` or
 * `x y`, for styles that keep each way apart (`[data-scrolls~='y']`): a box that scrolls only sideways then leaves an
 * up and down scroll to the page. Chrome stops the wheel at a box with `contain` even
 * when the box has nothing to scroll: a part given no height grows with its content, the box around it scrolls instead,
 * and the wheel over the part would move nothing. Read when its size changes, when the pointer comes in, and on a press
 * (a branch opened or closed), a wheel or a touch, before the browser scrolls. Ends with the returned function or with
 * `scroller`.
 */
export function scrollContain(scroller: ComponentBase): () => void {
  const read = (): string | null => {
    const box = boxOf(scroller);
    const y = box.scrollHeight > box.clientHeight + 1;
    const x = box.scrollWidth > box.clientWidth + 1;
    return x && y ? 'x y' : y ? 'y' : x ? 'x' : null;
  };
  const write = (ways: string | null) => {
    if (!scroller.isDisposed) put(scroller, 'data-scrolls', ways);
  };
  const check = () => {
    if (!scroller.isDisposed) measure(scroller, read, write);
  };
  const events = ['pointerenter', 'pointerup', 'wheel:passive', 'touchstart:passive'] as const;
  for (const name of events) void scroller.motif.on(name, check);
  const stopSize = onLayout(scroller, 'size', check);
  return () => {
    stopSize();
    for (const name of events) void scroller.motif.off(name, check);
  };
}
