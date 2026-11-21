/**
 * Real-browser checks of the PivotGrid's empty rows and columns (Totals and layout page): with `showEmptyRows` and
 * `showEmptyColumns` off, the members whose average rating is empty leave the table with their children and totals, and
 * come back with them on; axe in both themes.
 */
import { useTheme } from '../theme.mjs';

export default async function ({ page, base, check, axeSource }) {
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));

  await page.goto(base + 'pivotgrid/layout', { waitUntil: 'load' });
  const pivot = '.pg-empty';
  await page.locator(pivot).scrollIntoViewIfNeeded();
  await page.waitForSelector(`${pivot} .mx-pivot-grid__cell`, { timeout: 30000 });
  const grid = page.locator(`${pivot} [role="grid"]`);
  const counts = async () => `${await grid.getAttribute('aria-rowcount')}×${await grid.getAttribute('aria-colcount')}`;
  // The headers whose text is this member's alone (not its total's).
  const rowHeads = (text) => page.locator(`${pivot} .mx-pivot-grid__header[data-axis="row"]`).filter({ hasText: new RegExp(`^\\s*${text}\\s*$`) }).count();
  const settle = () => page.waitForTimeout(200);

  // Two rows of column headers and 19 lines, each open region on a line of its own (Black Sea's, Trabzon and its total,
  // and Muğla among them); the tree's column and 11 columns (2024's first two quarters among them).
  check('pivotgrid empty: shown at first', (await counts()) === '21×12' && (await rowHeads('Black Sea')) === 1 && (await rowHeads('Muğla')) === 1, `${await counts()}`);

  await page.getByRole('checkbox', { name: 'Empty rows' }).uncheck();
  await settle();
  check(
    'pivotgrid empty: showEmptyRows off leaves out the empty rows with their children and totals',
    (await counts()) === '17×12' && (await rowHeads('Black Sea')) === 0 && (await rowHeads('Muğla')) === 0 && (await rowHeads('İzmir')) === 1,
    `${await counts()} · Black Sea ${await rowHeads('Black Sea')} · Muğla ${await rowHeads('Muğla')}`,
  );

  await page.getByRole('checkbox', { name: 'Empty columns' }).uncheck();
  await settle();
  check('pivotgrid empty: showEmptyColumns off leaves out the empty columns', (await counts()) === '17×10', await counts());

  await page.getByRole('checkbox', { name: 'Empty rows' }).check();
  await settle();
  check('pivotgrid empty: the rows come back with showEmptyRows on', (await counts()) === '21×10' && (await rowHeads('Black Sea')) === 1, await counts());

  for (const theme of ['light', 'dark']) {
    await useTheme(page, theme);
    await page.addScriptTag({ content: axeSource });
    const violations = await page.evaluate(async () => (await window.axe.run(document.querySelector('section[aria-labelledby="empty"]'))).violations.map((v) => `${v.id}: ${v.nodes.slice(0, 2).map((n) => n.target.join(' ')).join(' | ')}`));
    check(`pivotgrid empty: axe clean in ${theme}`, violations.length === 0, violations.join(' ;; '));
  }
  await useTheme(page, null);
  check('pivotgrid empty: no page errors', errors.length === 0, errors.slice(0, 3).join(' | '));
}
