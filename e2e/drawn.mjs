// Charts and gauges draw themselves once their look and their room are measured, after the page has loaded: on a busy
// machine that can be later than any fixed wait. Until then a chart has no lines, and its table's empty box lies over it.

/** Waits until the fonts are there, every chart and gauge shown has drawn itself, and none has changed for ten frames. */
export async function chartsDrawn(page, timeout = 20000) {
  await page.waitForFunction(
    () => {
      if (document.fonts.status !== 'loaded') return false;
      const state = window.__drawn ?? (window.__drawn = { frames: 0, last: '' });
      const parts = [...document.querySelectorAll('.mx-chart, .mx-gauge, .mx-bar-gauge')].filter((e) => e.checkVisibility());
      const drawn = parts.every((e) => (e.matches('.mx-chart') ? e.hasAttribute('data-mode') && (e.dataset.mode === 'table' || e.hasAttribute('data-empty') || e.querySelector('svg :is(path, rect, circle)[d], svg rect, svg circle')) : e.querySelector('svg[viewBox]')));
      const now = parts.map((e) => { const r = e.getBoundingClientRect(); return `${r.width},${r.height},${e.querySelectorAll('svg *').length}`; }).join('|');
      state.frames = drawn && now === state.last ? state.frames + 1 : 0;
      state.last = now;
      if (state.frames < 10) return false;
      window.__drawn = undefined;
      return true;
    },
    null,
    { timeout },
  );
}
