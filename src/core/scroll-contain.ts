import type { ComponentBase } from '@motifx/core';
import { boxOf, measure, onLayout } from './measure';
import { mark } from './part-writes';

/**
 * Marks `scroller` with `data-scrolls` while its content overflows it, so that its styles keep a scroll at its edge from
 * passing to the page (`overscroll-behavior: contain`) only then. Chrome stops the wheel at a box with `contain` even
 * when the box has nothing to scroll: a part given no height grows with its content, the box around it scrolls instead,
 * and the wheel over the part would move nothing. Read when its size changes, when the pointer comes in, and on a press
 * (a branch opened or closed), a wheel or a touch, before the browser scrolls. Ends with the returned function or with
 * `scroller`.
 */
export function scrollContain(scroller: ComponentBase): () => void {
  const read = () => {
    const box = boxOf(scroller);
    return box.scrollHeight > box.clientHeight + 1 || box.scrollWidth > box.clientWidth + 1;
  };
  const write = (scrolls: boolean) => {
    if (!scroller.isDisposed) mark(scroller, 'data-scrolls', scrolls);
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
