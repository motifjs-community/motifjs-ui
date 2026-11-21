/**
 * Real-browser checks of the PivotGrid context menu: a right click on a row header opens the kit's menu with the
 * header's items, sorting the regions by a column of several data fields asks which one and orders them, opening the
 * whole level, Shift and F10 on a data cell with the app's own item first, Escape gives the focus back, axe with the
 * menu open in both themes.
 */
import { useTheme } from '../theme.mjs';

export default async function ({ page, base, check, axeSource }) {
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.goto(base + 'pivotgrid/layout', { waitUntil: 'load' });
  const grid = page.locator('.pg-menu');
  await grid.locator('.mx-pivot-grid__cell').first().waitFor({ timeout: 30000 });
  await grid.scrollIntoViewIfNeeded();
  // The menu's own popup while it is open (a submenu's sits inside it).
  const menu = '.pg-menu > .mx-context-menu > .mx-popup:popover-open > .mx-menu';
  const items = () => page.evaluate((m) => [...(document.querySelector(m)?.querySelectorAll(':scope > .mx-menu__item') ?? [])].map((i) => `${i.querySelector('.mx-menu__label').textContent}${i.getAttribute('aria-checked') === 'true' ? ' ✓' : ''}${i.getAttribute('aria-haspopup') ? ' ›' : ''}`).join(','), menu);
  const item = (text) => page.locator(`${menu} > .mx-menu__item`, { hasText: text });
  const header = (text) => grid.locator('.mx-pivot-grid__header', { hasText: new RegExp(`^${text}$`) }).first();
  const until = async (read, test) => {
    for (let i = 0; i < 40; i++) {
      if (test(await read())) return true;
      await page.waitForTimeout(100);
    }
    return false;
  };
  /** The regions down the rows, with the value each has in the Coffee column's Amount. */
  const regions = () =>
    page.evaluate(() =>
      [...document.querySelectorAll('.pg-menu .mx-pivot-grid__row')]
        .map((r) => ({ y: Number(/translateY\((-?[\d.]+)px\)/.exec(r.style.transform)?.[1] ?? 0), cells: [...r.querySelectorAll('.mx-pivot-grid__cell[aria-label]')] }))
        .sort((a, b) => a.y - b.y)
        .flatMap((r) => r.cells.map((c) => /^([^,›]+), Coffee, Amount: (.+)$/.exec(c.getAttribute('aria-label'))).filter((m) => m && m[1] !== 'Grand total'))
        .map((m) => ({ region: m[1], amount: Number(m[2].replace(/[^\d.-]/g, '')) })),
    );

  await header('Marmara').click({ button: 'right' });
  await page.waitForSelector(menu, { timeout: 5000 });
  check('pivotgrid menu: a right click on a row header opens its items', (await items()) === 'Expand,Expand all,Collapse all,Sort “Product” by this row ›,Hide “Region”,Width,Field chooser', await items());
  await page.keyboard.press('Escape');

  await header('Coffee').click({ button: 'right' });
  await page.waitForSelector(menu, { timeout: 5000 });
  check('pivotgrid menu: over several data fields, sorting by a column asks which one', (await items()) === 'Sort “Region” by this column ›,Sort “City” by this column ›,Hide “Product”,Field chooser', await items());
  await item('Sort “Region” by this column').hover();
  const sub = page.locator('.pg-menu .mx-context-menu .mx-menu__item', { hasText: /^Amount$/ });
  await sub.waitFor({ timeout: 5000 });
  await sub.click();
  const sorted = await until(regions, (list) => list.length > 1 && list.every((r, i) => i === 0 || list[i - 1].amount <= r.amount));
  check('pivotgrid menu: the regions follow the Coffee column’s Amount, ascending', sorted, JSON.stringify(await regions()));

  // Five regions open over their eight cities, each with a total: thirteen more lines, drawn or not.
  const lines = () => grid.locator('.mx-pivot-grid__viewport').getAttribute('aria-rowcount').then(Number);
  const before = await lines();
  await header('Marmara').click({ button: 'right' });
  await page.waitForSelector(menu, { timeout: 5000 });
  await item('Expand all').click();
  check('pivotgrid menu: Expand all opens every region', await until(lines, (n) => n === before + 13), `${before} → ${await lines()}`);

  const cell = grid.locator('.mx-pivot-grid__cell[aria-label]').first();
  await cell.click();
  await page.keyboard.press('Shift+F10');
  await page.waitForSelector(menu, { timeout: 5000 });
  const focused = await page.evaluate(() => document.activeElement?.textContent?.trim());
  check('pivotgrid menu: Shift and F10 on a data cell opens at it, the app’s item first and focused', (await items()) === 'Note this value,Field chooser' && focused === 'Note this value', `${await items()} / ${focused}`);
  for (const theme of ['light', 'dark']) {
    await useTheme(page, theme);
    await page.addScriptTag({ content: axeSource });
    const violations = await page.evaluate(async () => (await window.axe.run(document)).violations.map((v) => `${v.id}: ${v.nodes.slice(0, 2).map((n) => n.target.join(' ')).join(' | ')}`));
    check(`pivotgrid menu: axe clean with the menu open in ${theme}`, violations.length === 0, violations.join(' ;; '));
  }
  await useTheme(page, null);
  await page.keyboard.press('Escape');
  const closed = await until(() => page.locator(menu).count(), (n) => n === 0);
  const back = await page.evaluate(() => document.activeElement?.classList.contains('mx-pivot-grid__cell'));
  check('pivotgrid menu: Escape closes it and gives the focus back to the cell', closed && back, `${closed} / ${back}`);
  await page.keyboard.press('Shift+F10');
  await page.waitForSelector(menu, { timeout: 5000 });
  await page.keyboard.press('Enter');
  const note = await page.locator('.pg-menu-note').textContent();
  check('pivotgrid menu: the app’s item runs', /^Amount, .+: .+/.test(note ?? ''), note);
  check('pivotgrid menu: no page errors', errors.length === 0, errors.slice(0, 3).join(' | '));
}
