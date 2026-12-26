// A popup opened for the first time near the bottom of the window. Its content is drawn just after it opens (the
// options of a list), so a popup measured before that opens downward, squeezed, and only the second time on the side
// with room: the checks read where it is in each painted frame from the first one on.

/**
 * Scrolls `field` to `gap` pixels above the bottom of the window, opens it with `open` and returns, for the first
 * `frames` painted frames with `popup` open, which side it opened on and its box.
 */
export async function firstOpenNearBottom(page, field, popup, open, { gap = 60, frames = 4 } = {}) {
  await field.evaluate((el, gap) => {
    const box = (el.closest('.mx-field') ?? el).getBoundingClientRect();
    window.scrollBy(0, box.bottom - (innerHeight - gap));
  }, gap);
  await page.evaluate(({ popup, frames }) => {
    window.__openFrames = [];
    const look = () => {
      const open = document.querySelector(popup);
      if (open) {
        const box = open.getBoundingClientRect();
        window.__openFrames.push({ side: open.dataset.side, top: box.top, bottom: box.bottom, height: box.height, room: innerHeight });
      }
      if (window.__openFrames.length < frames) requestAnimationFrame(look);
    };
    requestAnimationFrame(look);
  }, { popup, frames });
  await open();
  await page.waitForFunction((frames) => window.__openFrames.length >= frames, frames);
  return page.evaluate(() => window.__openFrames);
}

/** Whether every frame shows the popup above its field, whole inside the window and not squeezed under `least` pixels. */
export function opensAbove(seen, least = 150) {
  return seen.length > 0 && seen.every((f) => f.side === 'top' && f.top >= 0 && f.bottom <= f.room && f.height >= least);
}
