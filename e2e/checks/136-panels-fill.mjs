/**
 * Real-browser check of content that fills a tab panel and a form: in tabs given a height the panel stays inside them, a
 * grid alone in a panel or in a form has no padding around it and its scroll bar stands at the edge, long text scrolls in
 * its panel, and a `padding` given to a tab holds.
 */
export default async function ({ page, base, check }) {
  await page.goto(base + 'tabs', { waitUntil: 'load' });
  const section = page.locator('section[aria-labelledby="fill"]');
  const tabs = section.locator('.mx-tabs').first();
  await tabs.locator('.mx-data-grid__body > .mx-data-grid__row').first().waitFor({ timeout: 10000 }).catch(() => {});
  await section.scrollIntoViewIfNeeded();
  const measure = () =>
    tabs.evaluate((el) => {
      const panel = el.querySelector(':scope > .mx-tabs__panels > .mx-tabs__panel:not([hidden])');
      const box = (part) => part.getBoundingClientRect();
      const view = panel.querySelector('.mx-data-grid__viewport');
      return {
        below: Math.round(box(el).bottom - box(panel).bottom),
        padding: getComputedStyle(panel).paddingInlineStart,
        scrolls: panel.scrollHeight > panel.clientHeight,
        gap: view ? [Math.round(box(panel).right - box(view).right), Math.round(box(panel).bottom - box(panel.firstElementChild).bottom)] : null,
      };
    });
  let m = await measure();
  check('a grid alone in a panel has no padding around it', m.padding === '0px', m.padding);
  check("the grid's scroll bar stands at the panel's edge, and the grid fills the panel", !!m.gap && m.gap[0] <= 1 && m.gap[1] <= 1, JSON.stringify(m.gap));
  check('the panel stays inside the tabs given a height', m.below >= 0, String(m.below));
  await tabs.locator('.mx-tabs__tab').nth(1).click();
  await page.waitForTimeout(200);
  m = await measure();
  check("text keeps the panel's padding and scrolls inside the panel", m.padding !== '0px' && m.scrolls && m.below >= 0, JSON.stringify(m));
  await tabs.locator('.mx-tabs__tab').nth(2).click();
  await page.waitForTimeout(200);
  m = await measure();
  check('a padding given to the tab holds', m.padding === '32px', m.padding);

  await page.goto(base + 'window', { waitUntil: 'load' });
  await page.locator('section[aria-labelledby="fill"]').getByRole('button', { name: 'Open the orders' }).click();
  const form = page.locator('.mx-form:has(.mx-data-grid)').first();
  await form.locator('.mx-data-grid__body > .mx-data-grid__row').first().waitFor({ timeout: 10000 }).catch(() => {});
  const filled = await form.evaluate((el) => {
    const content = el.querySelector('.mx-form__content');
    const grid = content.querySelector('.mx-data-grid');
    const a = content.getBoundingClientRect();
    const b = grid.getBoundingClientRect();
    return [a.left - b.left, a.top - b.top, a.right - b.right, a.bottom - b.bottom].map(Math.round);
  });
  check("a grid alone in a form fills its content area, its scroll bar at the window's edge", filled.every((d) => Math.abs(d) <= 1), filled.join(' '));
  await form.locator('.mx-form__close').click();
}
