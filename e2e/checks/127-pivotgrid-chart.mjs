/**
 * Real-browser checks of the PivotGrid chart page: the chart draws the regions, then the years along its axis, and
 * follows the pivot when a region opens; axe in both themes.
 */
import { useTheme } from '../theme.mjs';

export default async function ({ page, base, check, axeSource }) {
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));

  await page.goto(base + 'pivotgrid/chart', { waitUntil: 'load' });
  await page.waitForSelector('.pg-chart .mx-pivot-grid__cell', { timeout: 30000 });
  const chart = page.locator('.pg-chart-chart');
  const labels = () => chart.evaluate((el) => [...el.querySelectorAll('.mx-chart__ticks text')].map((t) => t.textContent.trim()));
  const until = async (test) => {
    for (let i = 0; i < 50; i++) {
      if (test(await labels())) return true;
      await page.waitForTimeout(100);
    }
    return false;
  };
  check('pivotgrid chart: the regions stand along the chart', await until((l) => l.includes('Aegean') && l.includes('Marmara')), (await labels()).join());
  check('pivotgrid chart: a bar per value', (await chart.locator('.mx-chart__bars').count()) > 0);

  const example = page.locator('.docs-example').filter({ has: page.locator('.pg-chart') });
  await example.getByRole('button', { name: 'Years along' }).click();
  check('pivotgrid chart: the years stand along it instead', await until((l) => l.includes('2024') && l.includes('2025') && !l.includes('Aegean')), (await labels()).join());
  await example.getByRole('button', { name: 'Regions along' }).click();
  await until((l) => l.includes('Aegean'));

  // Opening a region in the pivot puts its cities in the chart.
  await page.locator('.pg-chart .mx-pivot-grid__header[data-expandable]').filter({ hasText: 'Aegean' }).first().click();
  check('pivotgrid chart: it follows the pivot, a region opened', await until((l) => l.some((t) => t.includes('İzmir'))), (await labels()).join());

  for (const theme of ['light', 'dark']) {
    await useTheme(page, theme);
    await page.addScriptTag({ content: axeSource });
    const violations = await page.evaluate(async () => (await window.axe.run(document.querySelector('.docs-article'))).violations.map((v) => `${v.id}: ${v.nodes.slice(0, 2).map((n) => n.target.join(' ')).join(' | ')}`));
    check(`pivotgrid chart: axe clean in ${theme}`, violations.length === 0, violations.join(' ;; '));
  }
  await useTheme(page, null);
  check('pivotgrid chart: no page errors', errors.length === 0, errors.slice(0, 3).join(' | '));
}
