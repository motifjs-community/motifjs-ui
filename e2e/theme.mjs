// The page's theme and design language as the checks switch them. The kit's parts fade their colours (`transition`), so
// a switch shows its colours only once those fades end: a check that reads colours, or runs axe, sooner reads them on
// their way, and passes or fails by how fast the machine is.

/** Waits until the colour transitions running in the page (or a window it opened) have ended. */
export async function coloursSettled(page) {
  // `getAnimations()` brings the styles up to date first: the transitions a switch just started are among them.
  const fades = await page.evaluateHandle(() => document.getAnimations().filter((a) => a instanceof CSSTransition));
  // Their state is asked for, not `finished`: in what the browser leaves out (`content-visibility`) they end without
  // telling. The time between two looks is taken here, for a check may hold the page's own clock.
  while (await fades.evaluate((all) => all.some((a) => a.playState === 'running'))) await new Promise((r) => setTimeout(r, 20));
  await fades.dispose();
}

/** Gives the page `theme` (`null`: its own again) and waits until the colour transitions it started have ended. */
export async function useTheme(page, theme) {
  await page.evaluate((t) => {
    if (t === null) document.documentElement.removeAttribute('data-theme');
    else document.documentElement.dataset.theme = t;
  }, theme);
  await coloursSettled(page);
}
