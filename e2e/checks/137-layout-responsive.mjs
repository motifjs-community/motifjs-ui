/**
 * Real-browser check of layouts that take values per breakpoint of the room they are laid out in: the layout and form
 * examples at several widths, their labels telling the breakpoint, and the first frame drawn already laid out by the
 * room, not by the window.
 */
export default async function ({ page, base, check }) {
  // The first frames, read after each is drawn, in a tab of their own: the layout example's grid columns and where its
  // folders dock.
  const fresh = await page.context().browser().newPage({ viewport: page.viewportSize() });
  await fresh.addInitScript(() => {
    const frames = (window.__frames = []);
    const record = () => {
      const grid = document.querySelector('.layout-responsive .mx-grid');
      const stack = grid?.parentElement.querySelector(':scope > .mx-stack');
      if (grid) frames.push(`${getComputedStyle(grid).gridTemplateColumns.split(' ').length} ${stack?.dataset.mxDock} ${stack?.dataset.orientation}`);
    };
    const tick = () => {
      setTimeout(record, 0);
      if (frames.length < 30) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
  await fresh.goto(base + 'layout', { waitUntil: 'load' });
  await fresh.locator('.layout-responsive .mx-grid').waitFor({ timeout: 10000 }).catch(() => {});
  await fresh.waitForTimeout(600);
  const frames = await fresh.evaluate(() => window.__frames);
  await fresh.close();
  check('the first frame drawn is laid out by the room, not by the window', frames.length > 0 && frames.every((f) => f === frames[frames.length - 1]), frames.filter((f, i) => f !== frames[i - 1]).join(' -> '));

  await page.goto(base + 'layout', { waitUntil: 'load' });
  const layout = page.locator('section[aria-labelledby="responsive"]');
  await layout.locator('.layout-responsive .mx-grid').waitFor({ timeout: 10000 }).catch(() => {});

  const room = (selector, width) => page.evaluate(([s, w]) => (document.querySelector(s).style.inlineSize = `${w}px`), [selector, width]);
  const shell = () =>
    layout.evaluate((s) => {
      const dock = s.querySelector('.layout-responsive .mx-dock-panel');
      const stack = dock.querySelector(':scope > .mx-stack');
      const grid = dock.querySelector(':scope > .mx-grid');
      return {
        dock: stack.dataset.mxDock,
        orientation: stack.dataset.orientation,
        columns: getComputedStyle(grid).gridTemplateColumns.split(' ').length,
        first: getComputedStyle(grid.firstElementChild).gridColumnEnd,
      };
    });
  await layout.scrollIntoViewIfNeeded();
  await room('.layout-responsive', 1200);
  await page.waitForTimeout(250);
  let m = await shell();
  check('wide: the folders dock at the side, upright, and the cards take three columns', m.dock === 'start' && m.orientation === 'vertical' && m.columns === 3 && m.first === 'auto', JSON.stringify(m));
  await room('.layout-responsive', 700);
  await page.waitForTimeout(250);
  m = await shell();
  check('narrower: the folders go to the top in a row, the cards to two columns, the first one across both', m.dock === 'top' && m.orientation === 'horizontal' && m.columns === 2 && m.first === 'span 2', JSON.stringify(m));
  await room('.layout-responsive', 400);
  await page.waitForTimeout(250);
  m = await shell();
  check('narrow: one column of cards', m.columns === 1 && m.first === 'auto', JSON.stringify(m));
  const slider = layout.locator('[role="slider"]').first();
  await slider.focus();
  await page.keyboard.press('Home');
  await page.waitForTimeout(250);
  const label = await layout.locator('.layout-breakpoint').textContent();
  check("the label tells the grid's breakpoint, which follows the width", /320 px, the cards at xs/.test(label ?? ''), label ?? '');

  await page.goto(base + 'formlayout', { waitUntil: 'load' });
  const forms = page.locator('section[aria-labelledby="responsive"]');
  await forms.locator('.form-responsive .mx-form-layout__grid').waitFor({ timeout: 10000 }).catch(() => {});
  await forms.scrollIntoViewIfNeeded();
  const form = () =>
    forms.evaluate((s) => {
      const grid = s.querySelector('.form-responsive .mx-form-layout__grid');
      return {
        columns: getComputedStyle(grid).gridTemplateColumns.split(' ').length,
        labels: grid.querySelector('.mx-field').getAttribute('data-label-mode'),
        note: grid.lastElementChild.dataset.span ?? '1',
      };
    });
  await room('.form-responsive', 1200);
  await page.waitForTimeout(250);
  let f = await form();
  check('a wide form: three columns, the labels beside the boxes, the note in one column', f.columns === 3 && f.labels === 'side' && f.note === '1', JSON.stringify(f));
  await room('.form-responsive', 900);
  await page.waitForTimeout(250);
  f = await form();
  check('a narrower form: two columns, the labels on top, the note across the row', f.columns === 2 && f.labels === 'top' && f.note === 'all', JSON.stringify(f));
  await room('.form-responsive', 360);
  await page.waitForTimeout(250);
  f = await form();
  check('a narrow form: one column', f.columns === 1, JSON.stringify(f));
}
