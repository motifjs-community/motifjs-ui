/**
 * Real-browser checks of the mouse wheel over DataGrid, TreeList and GridLookup rows: the wheel scrolls the rows up and
 * down, Shift and a sideways wheel scroll them sideways, rows that scroll only sideways are scrolled sideways by the
 * wheel (right to left too) and give the wheel to the page at their end, rows at their end keep it, and rows with
 * nothing to scroll leave it to the page.
 */

export default async function ({ page, base, check }) {
  const scrollY = () => page.evaluate(() => Math.round(window.scrollY));
  const at = (vp) => vp.evaluate((v) => [Math.round(v.scrollTop), Math.round(Math.abs(v.scrollLeft)), v.scrollWidth - v.clientWidth, v.scrollHeight - v.clientHeight]);
  /** The wheel over the middle of a viewport's rows, in steps, then a rest for the browser's smooth scroll. */
  const turn = async (vp, dx, dy, steps = 1) => {
    const r = await vp.boundingBox();
    await page.mouse.move(r.x + r.width / 2, r.y + Math.min(r.height - 20, 90));
    for (let i = 0; i < steps; i++) {
      await page.mouse.wheel(dx, dy);
      await page.waitForTimeout(60);
    }
    await page.waitForTimeout(500);
  };
  /** Puts a grid in the middle of the window, so that the page can scroll both ways around it. */
  const center = (grid) => grid.evaluate((g) => g.scrollIntoView({ block: 'center', behavior: 'instant' }));
  /** Whether each header cell still stands over its column's cells. */
  const lined = (grid) =>
    grid.evaluate((g) => {
      const head = [...g.querySelectorAll('.mx-data-grid__row--header [data-field]')];
      const row = g.querySelector('.mx-data-grid__body > .mx-data-grid__row:not([hidden])');
      return head.every((h) => {
        const c = row?.querySelector(`[data-field="${h.dataset.field}"]`);
        return !c || Math.abs(c.getBoundingClientRect().left - h.getBoundingClientRect().left) < 1;
      });
    });

  // Rows that scroll only sideways.
  await page.goto(base + 'datagrid/scrolling', { waitUntil: 'load' });
  const across = page.locator('.dg-wheel-across');
  await across.locator('.mx-data-grid__body .mx-data-grid__row').first().waitFor();
  await center(across);
  await page.waitForTimeout(400);
  const avp = across.locator('.mx-data-grid__viewport');
  const a0 = await at(avp);
  const y0 = await scrollY();
  await turn(avp, 0, 100, 3);
  const a1 = await at(avp);
  check('the wheel scrolls rows that scroll only sideways sideways, the header along, the page stays', a0[3] === 0 && a1[1] === 300 && a1[0] === 0 && (await scrollY()) === y0 && (await lined(across)), `${a0} → ${a1}, page ${y0} → ${await scrollY()}`);
  await turn(avp, 0, -100);
  const a2 = await at(avp);
  check('…up toward their start', a2[1] === 200, `${a2}`);
  await turn(avp, 0, 100, 20);
  const a3 = await at(avp);
  check('…as far as their end', a3[1] === a3[2], `${a3}`);
  // Back at their start, a turn up goes to the page (here at its end, so it is measured upward).
  await avp.evaluate((v) => v.scrollTo({ left: 0, behavior: 'instant' }));
  await page.waitForTimeout(300);
  const y1 = await scrollY();
  await turn(avp, 0, -100, 2);
  const y2 = await scrollY();
  check('…and at an end the wheel goes on to the page', y1 > 0 && y2 < y1 && (await at(avp))[1] === 0, `page ${y1} → ${y2}`);

  // Right to left: down still goes toward the end, which is on the left.
  await page.evaluate(() => document.documentElement.setAttribute('dir', 'rtl'));
  await page.waitForTimeout(400);
  await avp.evaluate((v) => v.scrollTo({ left: 0, behavior: 'instant' }));
  await center(across);
  await page.waitForTimeout(300);
  // The customer column scrolls; the number is pinned.
  const lastLeft = () => across.evaluate((g) => Math.round(g.querySelector('.mx-data-grid__row--header [data-field="customer"]').getBoundingClientRect().left));
  const before = await lastLeft();
  await turn(avp, 0, 100, 2);
  const rtl = await at(avp);
  const after = await lastLeft();
  check('right to left, the wheel scrolls toward the end on the left', rtl[1] === 200 && after === before + 200 && (await lined(across)), `${rtl} ${before} → ${after}`);
  await page.evaluate(() => document.documentElement.removeAttribute('dir'));

  // Rows that scroll up and down.
  await page.goto(base + 'datagrid/drag-select', { waitUntil: 'load' });
  const grid = page.locator('.dg-mouse-scroll');
  await grid.locator('.mx-data-grid__body .mx-data-grid__row').first().waitFor();
  await center(grid);
  await page.waitForTimeout(400);
  const vp = grid.locator('.mx-data-grid__viewport');
  const g0 = await scrollY();
  await turn(vp, 0, 100, 3);
  const down = await at(vp);
  check('the wheel scrolls the rows up and down, not sideways, the page stays', down[0] === 300 && down[1] === 0 && (await scrollY()) === g0, `${down}, page ${g0} → ${await scrollY()}`);
  await page.keyboard.down('Shift');
  await turn(vp, 0, 100, 2);
  await page.keyboard.up('Shift');
  const shifted = await at(vp);
  check('Shift with the wheel scrolls them sideways', shifted[1] === 200 && shifted[0] === 300 && (await lined(grid)), `${shifted}`);
  await turn(vp, 100, 0);
  const side = await at(vp);
  check('a sideways wheel or touchpad scrolls them sideways', side[1] === 300 && side[0] === 300, `${side}`);
  await vp.evaluate((v) => v.scrollTo({ top: v.scrollHeight, behavior: 'instant' }));
  await page.waitForTimeout(300);
  const g1 = await scrollY();
  await turn(vp, 0, 100, 3);
  check('at their end the rows keep the wheel: the page stays', (await scrollY()) === g1, `${g1} → ${await scrollY()}`);

  // TreeList.
  await page.goto(base + 'treelist', { waitUntil: 'load' });
  const large = page.locator('.tl-large');
  await large.locator('.mx-data-grid__body .mx-data-grid__row').first().waitFor();
  await center(large);
  await page.waitForTimeout(400);
  const lvp = large.locator('.mx-data-grid__viewport');
  await turn(lvp, 0, 100, 2);
  const tl = await at(lvp);
  check('the wheel scrolls a TreeList', tl[0] === 200, `${tl}`);
  const folders = page.locator('.tl-folders');
  await center(folders);
  await page.waitForTimeout(400);
  const fvp = folders.locator('.mx-data-grid__viewport');
  const f0 = await scrollY();
  const fAt = await at(fvp);
  await turn(fvp, 0, 100, 2);
  const f1 = await scrollY();
  check('rows with nothing to scroll leave the wheel to the page', fAt[2] <= 1 && fAt[3] <= 1 && f1 > f0, `${fAt}, page ${f0} → ${f1}`);

  // GridLookup: the wheel scrolls the list in the popup, which stays open.
  await page.goto(base + 'gridlookup', { waitUntil: 'load' });
  const field = page.locator('.gl-field [role="combobox"]').first();
  await page.waitForFunction(() => document.querySelector('.gl-field .mx-drop-down__value')?.textContent.includes('4321'));
  await field.click();
  const popup = page.locator('.mx-grid-lookup__popup:popover-open');
  await page.waitForFunction(() => document.querySelectorAll('.mx-grid-lookup__popup:popover-open .mx-data-grid__body > .mx-data-grid__row:not([hidden])').length > 5);
  await page.waitForTimeout(300);
  const pvp = popup.locator('.mx-data-grid__viewport');
  const p0 = await scrollY();
  await turn(pvp, 0, 100, 2);
  const lookup = await at(pvp);
  check('the wheel scrolls the list of a GridLookup, which stays open, the page stays', lookup[0] === 200 && (await popup.count()) === 1 && (await scrollY()) === p0, `${lookup}, open ${await popup.count()}, page ${p0} → ${await scrollY()}`);
  await page.keyboard.press('Escape');
}
