/**
 * Real-browser checks of the PivotGrid sorting and filtering page: members by their texts and by their totals, an order
 * of the app's own and turned around, regions kept, left out and joined by the rows of a filter expression, a member of
 * an interval kept, header filters with entries of their own (a group of regions beside the regions, ranges of amounts),
 * axe in both themes.
 */
import { useTheme } from '../theme.mjs';

export default async function ({ page, base, check, axeSource }) {
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));

  // The body rows of a pivot in their order, each as its cells' texts in column order.
  const rowsOf = (sel) =>
    page.evaluate((s) => {
      const index = (el, name) => Number(el.getAttribute(name));
      return [...document.querySelectorAll(`${s} .mx-pivot-grid__body > .mx-pivot-grid__row`)]
        .sort((a, b) => index(a, 'aria-rowindex') - index(b, 'aria-rowindex'))
        .map((r) => [...r.children].sort((a, b) => index(a, 'aria-colindex') - index(b, 'aria-colindex')).map((c) => c.textContent.trim()).join(' | '));
    }, sel);
  const columnsOf = (sel) => page.evaluate((s) => [...document.querySelectorAll(`${s} .mx-pivot-grid__head .mx-pivot-grid__header[data-axis='column']`)].map((c) => c.textContent.trim()), sel);
  const until = async (read, sel, test) => {
    for (let i = 0; i < 50; i++) {
      if (test(await read(sel))) return true;
      await page.waitForTimeout(100);
    }
    return false;
  };
  const example = (sel) => page.locator('.docs-example').filter({ has: page.locator(sel) });
  const ready = (sel) => page.waitForSelector(`${sel} .mx-pivot-grid__cell`, { timeout: 30000 });

  await page.goto(base + 'pivotgrid/sorting', { waitUntil: 'load' });
  for (const sel of ['.pg-sorting', '.pg-own-order', '.pg-filtering', '.pg-filter-items']) await ready(sel);

  // The order of members.
  await example('.pg-sorting').getByRole('button', { name: 'By text' }).click();
  check('pivotgrid sorting: months by their names', await until(rowsOf, '.pg-sorting', (r) => r[0].startsWith('April') && r[1].startsWith('August')), (await rowsOf('.pg-sorting')).slice(0, 3).join(' / '));
  await example('.pg-sorting').getByRole('button', { name: 'By amount' }).click();
  await example('.pg-sorting').getByRole('checkbox', { name: 'Descending' }).check();
  const totals = (rows) => rows.slice(0, -1).map((r) => Number(r.split(' | ').at(-1).replace(/,/g, '')));
  check('pivotgrid sorting: months by their total, largest first', await until(rowsOf, '.pg-sorting', (r) => totals(r).every((n, i, all) => i === 0 || all[i - 1] >= n) && totals(r)[0] > totals(r).at(-1)), (await rowsOf('.pg-sorting')).slice(0, 3).join(' / '));

  // An order of the app's own.
  const bands = (c) => c.slice(0, 3).join();
  check('pivotgrid sorting: compare orders the members its own way', await until(columnsOf, '.pg-own-order', (c) => bands(c) === 'Low,Medium,High'), (await columnsOf('.pg-own-order')).join());
  await example('.pg-own-order').getByRole('checkbox', { name: 'Descending' }).check();
  check('pivotgrid sorting: sortOrder turns that order around', await until(columnsOf, '.pg-own-order', (c) => bands(c) === 'High,Medium,Low'), (await columnsOf('.pg-own-order')).join());
  await example('.pg-own-order').getByRole('checkbox', { name: 'Descending' }).uncheck();
  await example('.pg-own-order').getByRole('checkbox', { name: 'In their own order' }).uncheck();
  check('pivotgrid sorting: without it, by their values', await until(columnsOf, '.pg-own-order', (c) => bands(c) === 'High,Low,Medium'), (await columnsOf('.pg-own-order')).join());

  // Filters by values, by an expression with them, and by members of an interval.
  const regions = (rows) => rows.filter((r) => / total \|/.test(r) && !r.startsWith('Grand total')).map((r) => r.split(' total')[0]);
  check('pivotgrid filtering: the chosen regions', (await regions(await rowsOf('.pg-filtering'))).join() === 'Aegean,Marmara', (await rowsOf('.pg-filtering')).join(' / '));
  await example('.pg-filtering').getByRole('checkbox', { name: 'Or sales over 400' }).check();
  // Rows are drawn as they scroll in: a region not chosen among the first is enough.
  check('pivotgrid filtering: a filter expression keeps its rows too', await until(rowsOf, '.pg-filtering', (r) => regions(r).join().startsWith('Aegean,Black Sea')), regions(await rowsOf('.pg-filtering')).join());
  await example('.pg-filtering').getByRole('checkbox', { name: 'Or sales over 400' }).uncheck();
  await example('.pg-filtering').getByRole('checkbox', { name: 'Leave these out' }).check();
  check('pivotgrid filtering: every region but those', await until(rowsOf, '.pg-filtering', (r) => regions(r).join() === 'Black Sea,Central Anatolia,Mediterranean'), (await rowsOf('.pg-filtering')).join(' / '));
  await example('.pg-filtering').getByRole('button', { name: '2025' }).click();
  check('pivotgrid filtering: a member of an interval keeps its year', await until(columnsOf, '.pg-filtering', (c) => c.includes('2025') && !c.includes('2024')), (await columnsOf('.pg-filtering')).join());

  // Header filters with entries of their own.
  const items = page.locator('.pg-filter-items');
  await items.scrollIntoViewIfNeeded();
  const chip = (title) => items.locator('.mx-pivot-grid__field-chip').filter({ hasText: new RegExp(`^${title}$`) });
  const window = page.locator('.mx-pivot-grid__values:not([hidden])');
  const grand = async () => Number((await rowsOf('.pg-filter-items')).at(-1).split(' | ').at(-1).replace(/,/g, ''));
  const firsts = async () => (await rowsOf('.pg-filter-items')).map((r) => r.split(' | ')[0]).filter((t) => t !== 'Grand total');
  await chip('Region').locator('.mx-pivot-grid__field-chip-filter').click();
  await window.locator('[role="option"]').nth(1).waitFor({ timeout: 5000 }).catch(() => {});
  const entries = (await window.locator('[role="option"]').allTextContents()).map((t) => t.replace(/[\d,]+$/, '').trim());
  check('pivotgrid filtering: a function adds an entry of its own before the members', entries.slice(0, 3).join() === 'Select all,On the coast,Aegean' && entries.length === 7, entries.join(' | '));
  await window.locator('[role="option"]', { hasText: 'On the coast' }).click();
  await window.locator('.mx-pivot-grid__apply').click();
  check('pivotgrid filtering: the entry keeps the rows its expression passes', await until(firsts, null, (f) => f.join() === 'Aegean,Black Sea,Marmara,Mediterranean'), (await firsts()).join());
  const before = await grand();
  await chip('Sale size').locator('.mx-pivot-grid__field-chip-filter').click();
  await window.locator('[role="option"]').nth(1).waitFor({ timeout: 5000 }).catch(() => {});
  await window.locator('[role="option"]', { hasText: '300 and over' }).click();
  await window.locator('.mx-pivot-grid__apply').click();
  check('pivotgrid filtering: ranges of amounts of the app’s own keep their rows', await until(grand, null, (n) => n > 0 && n < before), `${before} → ${await grand()}`);
  check('pivotgrid filtering: both chips read as filtered', (await chip('Region').getAttribute('aria-label'))?.endsWith(', filtered') && (await chip('Sale size').getAttribute('aria-label'))?.endsWith(', filtered'));
  await chip('Sale size').locator('.mx-pivot-grid__field-chip-filter').click();
  await window.locator('[role="option"]').nth(1).waitFor({ timeout: 5000 }).catch(() => {});
  await window.locator('[role="option"]', { hasText: 'Select all' }).click();
  await window.locator('.mx-pivot-grid__apply').click();
  check('pivotgrid filtering: every entry of its own chosen still filters', await until(grand, null, (n) => n > 0 && n <= before) && (await chip('Sale size').getAttribute('aria-label'))?.endsWith(', filtered'), String(await grand()));

  for (const theme of ['light', 'dark']) {
    await useTheme(page, theme);
    await page.addScriptTag({ content: axeSource });
    const violations = await page.evaluate(async () => (await window.axe.run(document.querySelector('.docs-article'))).violations.map((v) => `${v.id}: ${v.nodes.slice(0, 2).map((n) => n.target.join(' ')).join(' | ')}`));
    check(`pivotgrid sorting: axe clean in ${theme}`, violations.length === 0, violations.join(' ;; '));
  }
  await useTheme(page, null);
  check('pivotgrid sorting: no page errors', errors.length === 0, errors.slice(0, 3).join(' | '));
}
