// The frame rate as the checks measure it. Not every screen draws 60 frames a second (a headless browser may draw 32),
// so a frame is counted missed against this screen's own frame: when the next one comes half a frame late or more,
// the page kept the screen from drawing one. Frames are timed by their own time (the rAF timestamp), not by when a
// callback ran: the other callbacks of the same frame push that by a few milliseconds, and a fixed limit made for 60
// frames a second (34 ms, two frames) counts that push as a long frame on a screen of 32.

/** How long a frame of this screen is with nothing going on, in milliseconds. */
export function screenFrame(page) {
  return page.evaluate(
    () =>
      new Promise((done) => {
        const times = [];
        const tick = (t) => (times.push(t) < 31 ? requestAnimationFrame(tick) : done((times[30] - times[0]) / 30));
        requestAnimationFrame(tick);
      }),
  );
}

/**
 * Waits until the page drew `count` more frames. What follows a scroll is in its place by the second one, however long a
 * frame takes: a fixed time is long enough on one machine and too short on a busy one.
 */
export function framesDrawn(page, count = 3) {
  return page.evaluate(
    (n) =>
      new Promise((done) => {
        const tick = () => (n-- > 0 ? requestAnimationFrame(tick) : setTimeout(done));
        tick();
      }),
    count,
  );
}

/** The longest a frame may take before it counts as missed, for a screen whose frame is `frameMs`. */
export function missedAfter(frameMs) {
  return frameMs * 1.5;
}

/** A measure as the checks write it: "32 of the screen's 32 fps, 0/64 frames missed". */
export function framesText(stats, frameMs) {
  return `${Math.round(1000 / stats.avg)} of the screen's ${Math.round(1000 / frameMs)} fps, ${stats.long}/${stats.frames} frames missed`;
}
