/**
 * Real-browser check of `flush` in the containers besides Card: a grid or a list in a tab, an accordion's section, a
 * popover and a document sits on the edges of the part that holds it, without a frame; the text under it keeps the
 * part's padding.
 */
export default async function ({ page, base, check }) {
  await page.goto(base + 'control', { waitUntil: 'load' });
  const demo = page.locator('.ctl-flush-containers');
  await demo.locator('.mx-data-grid').first().waitFor({ timeout: 10000 });
  await demo.scrollIntoViewIfNeeded();
  await page.waitForTimeout(300);

  // How far the part's inside edges are from the control's: 0 is on the edge.
  const placed = (holder) =>
    holder.evaluate((part) => {
      const control = part.querySelector(':scope > [data-flush]');
      const r = part.getBoundingClientRect();
      const c = control.getBoundingClientRect();
      const left = r.left + part.clientLeft;
      const text = part.querySelector(':scope > p');
      const style = getComputedStyle(control);
      return {
        left: c.left - left,
        right: left + part.clientWidth - c.right,
        top: c.top - r.top - part.clientTop,
        bottom: r.top + part.clientTop + part.clientHeight - c.bottom,
        border: style.borderTopWidth,
        radius: style.borderTopLeftRadius,
        text: text && text.getBoundingClientRect().left - left,
        padding: parseFloat(getComputedStyle(part).paddingLeft),
        overflow: part.scrollWidth - part.clientWidth,
      };
    });
  const on = (...gaps) => gaps.every((gap) => Math.abs(gap) < 1);
  const bare = (m) => m.border === '0px' && m.radius === '0px' && m.overflow <= 0;

  for (const [name, selector] of [
    ['a tab', '.mx-tabs__panel:not([hidden])'],
    ['an accordion section', '.mx-accordion__body'],
  ]) {
    const m = await placed(demo.locator(selector).first());
    check(`a flush grid in ${name} sits on its sides and top, without a frame`, on(m.left, m.right, m.top) && bare(m), JSON.stringify(m));
    check('…and the text under it keeps the padding', m.padding > 0 && Math.abs(m.text - m.padding) < 1, JSON.stringify(m));
  }

  await demo.getByRole('tab', { name: 'Team' }).click();
  const team = demo.locator('.mx-tabs__panel:has(> .mx-list-box)');
  await team.locator('.mx-list__item').first().waitFor();
  await page.waitForTimeout(300);
  const list = await placed(team);
  check('a flush list alone in a tab reaches all four edges', on(list.left, list.right, list.top, list.bottom) && list.overflow <= 0, JSON.stringify(list));

  await demo.getByRole('button', { name: 'Orders in a popover' }).click();
  const body = page.locator('.mx-popover__body:has(> .mx-data-grid)');
  await body.waitFor({ timeout: 10000 });
  await page.waitForTimeout(400);
  const pop = await placed(body);
  // The popover around the body: nothing but its border may be between.
  const gap = await body.evaluate((part) => {
    const surface = part.closest('.mx-popover');
    const s = surface.getBoundingClientRect();
    const c = part.querySelector(':scope > [data-flush]').getBoundingClientRect();
    const b = parseFloat(getComputedStyle(surface).borderLeftWidth);
    return { left: c.left - s.left - b, right: s.right - c.right - b, bottom: s.bottom - c.bottom - b };
  });
  check('a flush grid in a popover reaches its sides and bottom, without a frame', on(pop.left, pop.right, pop.bottom, gap.left, gap.right, gap.bottom) && bare(pop), JSON.stringify({ ...pop, gap }));
  await page.keyboard.press('Escape');

  // A document's panel has no padding: its grid is marked here to see it give up its frame.
  await page.goto(base + 'tabdocs', { waitUntil: 'load' });
  const panel = page.locator('.mx-tabdocs__panel:visible:has(> .mx-data-grid)').first();
  await panel.waitFor({ timeout: 10000 });
  const own = await panel.evaluate((part) => {
    const grid = part.querySelector(':scope > .mx-data-grid');
    const border = getComputedStyle(grid).borderTopWidth;
    grid.setAttribute('data-flush', '');
    return border;
  });
  const doc = await placed(panel);
  check('a flush grid in a document fills its panel, without the frame it has otherwise', own !== '0px' && on(doc.left, doc.right, doc.top) && bare(doc), JSON.stringify({ own, ...doc }));
}
