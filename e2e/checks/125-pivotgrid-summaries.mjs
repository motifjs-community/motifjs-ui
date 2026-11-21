/**
 * Real-browser checks of the PivotGrid summaries and display page: shares of the row, of all and of the parent, changes
 * from the month before and the year so far, a calculation of the field's own, axe in both themes.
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
        .map((r) => [...r.children].sort((a, b) => index(a, 'aria-colindex') - index(b, 'aria-colindex')).map((c) => c.textContent.trim()));
    }, sel);
  const until = async (sel, test) => {
    for (let i = 0; i < 50; i++) {
      if (test(await rowsOf(sel))) return true;
      await page.waitForTimeout(100);
    }
    return false;
  };
  const number = (text) => Number(text.replace(/,/g, ''));
  const example = (sel) => page.locator('.docs-example').filter({ has: page.locator(sel) });

  await page.goto(base + 'pivotgrid/summaries', { waitUntil: 'load' });
  for (const sel of ['.pg-summaries', '.pg-display', '.pg-variation', '.pg-own-calculation']) await page.waitForSelector(`${sel} .mx-pivot-grid__cell`, { timeout: 30000 });

  // The summary types, and one of the field's own.
  const heads = await page.evaluate(() => [...document.querySelectorAll('.pg-summaries .mx-pivot-grid__head .mx-pivot-grid__header[data-axis="column"]')].map((c) => c.textContent.trim()));
  check('pivotgrid summaries: the summary types under the grand total', heads.join().startsWith('Grand total,Sales,Cities,Total,Average'), heads.join());
  const totals = (await rowsOf('.pg-summaries')).at(-1);
  check('pivotgrid summaries: the grand total counts every sale and the different cities', totals?.[0] === 'Grand total' && totals[1] === '20,000' && totals[2] === '8', totals?.join(' | '));
  await page.locator('.pg-summaries [tabindex="0"]').focus();
  await page.keyboard.press('Control+End');
  const perUnit = await page.evaluate(() => document.activeElement?.getAttribute('aria-label') ?? '');
  check('pivotgrid summaries: a custom summary', /^Grand total, Grand total, Per unit: \d+\.\d{1,2}$/.test(perUnit), perUnit);

  // Shares: of its row, of all, of its region.
  const last = (rows, name) => rows.find((r) => r[0] === name)?.at(-1);
  const cities = (rows) => rows.filter((r) => r.length > 1 && r[1] !== '' && !/total/i.test(r[0]));
  check('pivotgrid display: a share of the row is all of the row at its total', await until('.pg-display', (r) => cities(r).length > 0 && cities(r).every((row) => row.at(-1) === '100%')), (await rowsOf('.pg-display')).slice(0, 3).map((r) => r.join(' | ')).join(' / '));
  await example('.pg-display').getByRole('button', { name: 'Of all' }).click();
  // The grand total is the last row: the rows are drawn as they scroll in.
  await page.locator('.pg-display .mx-pivot-grid__viewport').evaluate((v) => (v.scrollTop = v.scrollHeight));
  check('pivotgrid display: a share of all is all of it at the grand total', await until('.pg-display', (r) => last(r, 'Grand total') === '100%' && cities(r).every((row) => row.at(-1) !== '100%')), String(last(await rowsOf('.pg-display'), 'Grand total')));
  const ofAll = (await rowsOf('.pg-display')).filter((r) => / total$/.test(r[0])).map((r) => `${r[0]}=${r.at(-1)}`);
  await example('.pg-display').getByRole('button', { name: 'Of the region' }).click();
  // A region's parent is the grand total: its share is the same as of all.
  check('pivotgrid display: a share of the parent, a region of all', await until('.pg-display', (r) => r.filter((row) => / total$/.test(row[0])).map((row) => `${row[0]}=${row.at(-1)}`).join() === ofAll.join() && cities(r).some((row) => row.at(-1) !== '100%')), ofAll.join());

  // Changes from the month before and the year so far.
  const months = await rowsOf('.pg-variation');
  const at = (name) => months.find((r) => r[0] === name);
  const [jan, feb, dec] = [at('January'), at('February'), at('December')];
  check('pivotgrid display: the first month has no change', !!jan && jan[2] === '' && jan[3] === '', jan?.join(' | '));
  check('pivotgrid display: a change from the month before', !!feb && Math.abs(number(feb[2]) - (number(feb[1]) - number(jan[1]))) <= 1, `${jan?.join(' | ')} / ${feb?.join(' | ')}`);
  check('pivotgrid display: the year so far adds up its months', !!feb && Math.abs(number(feb[4]) - (number(jan[1]) + number(feb[1]))) <= 1 && number(jan[4]) === number(jan[1]), feb?.join(' | '));
  check('pivotgrid display: the year so far is all of the year at its end', dec?.[5] === '100%', dec?.join(' | '));

  // A calculation of the field's own: every product's index of all sales is 100.
  const index = await rowsOf('.pg-own-calculation');
  const grand = index.find((r) => r[0] === 'Grand total');
  check('pivotgrid display: a calculation of its own over the cell and its totals', !!grand && grand.slice(1).every((c) => c === '100') && index.some((r) => r[0] !== 'Grand total' && r.slice(1, -1).some((c) => c !== '100' && c !== '')), grand?.join(' | '));

  for (const theme of ['light', 'dark']) {
    await useTheme(page, theme);
    await page.addScriptTag({ content: axeSource });
    const violations = await page.evaluate(async () => (await window.axe.run(document.querySelector('.docs-article'))).violations.map((v) => `${v.id}: ${v.nodes.slice(0, 2).map((n) => n.target.join(' ')).join(' | ')}`));
    check(`pivotgrid display: axe clean in ${theme}`, violations.length === 0, violations.join(' ;; '));
  }
  await useTheme(page, null);
  check('pivotgrid display: no page errors', errors.length === 0, errors.slice(0, 3).join(' | '));
}
