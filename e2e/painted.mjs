// What the browser painted, frame by frame, as the checks read it. A state read in the page at a frame (a timer after a
// frame callback, or the next frame's callback) is not what that frame painted: a task that runs between the two (a
// router mounting a page) changes the page after the paint, and the next frame lays it out before painting it again.
// So the page only marks each new state as it happens (a mutation observer, in the task that made it), and the
// browser's own trace tells which state each paint drew: the last one marked before it.

/**
 * Opens `url` in a tab of its own and returns the states its paints drew, in order, one entry for each change: `read`
 * runs in the page after every change to its document and returns a state as a string, or null while there is nothing
 * to read yet. Only Chromium traces.
 */
export async function paintedStates(browser, url, read, { viewport, wait, settle = 600 } = {}) {
  const page = await browser.newPage({ viewport });
  await page.addInitScript({
    content: `(() => {
      const read = ${read.toString()};
      let last = null;
      const note = () => {
        let state = null;
        try { state = read(); } catch {}
        if (state === null || state === last) return;
        last = state;
        performance.mark('painted-state:' + state);
      };
      new MutationObserver(note).observe(document, { subtree: true, childList: true, attributes: true, characterData: true });
    })();`,
  });
  await browser.startTracing(page, { categories: ['devtools.timeline', 'blink.user_timing'] });
  let trace;
  try {
    await page.goto(url, { waitUntil: 'load' });
    if (wait) await page.locator(wait).first().waitFor({ timeout: 10000 }).catch(() => {});
    await page.waitForTimeout(settle);
  } finally {
    trace = await browser.stopTracing();
    await page.close();
  }
  const parsed = JSON.parse(trace.toString());
  const events = Array.isArray(parsed) ? parsed : parsed.traceEvents;
  const marks = events.filter((e) => e.name?.startsWith('painted-state:')).sort((a, b) => a.ts - b.ts);
  if (!marks.length) return [];
  const paints = events.filter((e) => e.name === 'Paint' && e.pid === marks[0].pid).sort((a, b) => a.ts - b.ts);
  const drawn = [];
  for (const paint of paints) {
    const mark = marks.findLast((m) => m.ts < paint.ts);
    if (!mark) continue;
    const state = mark.name.slice('painted-state:'.length);
    if (drawn[drawn.length - 1] !== state) drawn.push(state);
  }
  return drawn;
}
