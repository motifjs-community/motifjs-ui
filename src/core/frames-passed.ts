/** One frame of a screen that draws 60 a second: what the speeds given in pixels per frame are counted in. */
const FRAME = 1000 / 60;
/** After a longer stall it goes on from where it is instead of jumping by all the time lost. */
const MOST = 6;

/**
 * Tells at each call how many frames of a 60 Hz screen passed since the last one (1 the first time): what moves a step a
 * frame goes as far in a second on a faster screen, and on a machine that misses frames.
 */
export function framesPassed(): () => number {
  let last = 0;
  return () => {
    const now = performance.now();
    const passed = last ? Math.min(MOST, Math.max(0, now - last) / FRAME) : 1;
    last = now;
    return passed;
  };
}
