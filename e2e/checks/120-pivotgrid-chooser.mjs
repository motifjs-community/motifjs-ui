/**
 * Real-browser checks of the PivotGrid field chooser: the panel's button opens it with every field listed and the areas,
 * a field checked or unchecked moves at once, Escape gives the focus back, with OK nothing moves before OK and Cancel
 * leaves the pivot as it was, the stacked layout, axe with the window open in both themes.
 */
import { useTheme } from '../theme.mjs';

export default async function ({ page, base, check, axeSource }) {
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.goto(base + 'pivotgrid/panel', { waitUntil: 'load' });
  const grid = page.locator('.pg-chooser');
  await grid.locator('.mx-pivot-grid__cell').first().waitFor({ timeout: 30000 });
  await grid.scrollIntoViewIfNeeded();
  const win = '.mx-pivot-grid__chooser-window';
  const areasOf = (sel) => page.evaluate((s) => [...document.querySelector(s).querySelectorAll(':scope .mx-pivot-grid__field-area')].map((a) => `${a.dataset.area}: ${[...a.querySelectorAll('.mx-pivot-grid__field-chip')].map((c) => c.textContent.trim()).join(' ')}`).join(' | '), sel);
  const pivotAreas = () => areasOf('.pg-chooser > .mx-pivot-grid__field-panel');
  const windowAreas = () => areasOf(`${win} .mx-pivot-grid__chooser-areas`);
  const listed = () => page.evaluate((w) => [...document.querySelectorAll(`${w} [role="option"]`)].map((o) => `${o.textContent.trim()}${o.getAttribute('aria-selected') === 'true' ? '✓' : ''}`).join(','), win);
  const option = (text) => page.locator(`${win} [role="option"]`, { hasText: text });
  const until = async (read, test) => {
    for (let i = 0; i < 40; i++) {
      if (test(await read())) return true;
      await page.waitForTimeout(100);
    }
    return false;
  };
  const open = async () => page.waitForSelector(`${win} [role="option"]`, { timeout: 5000 });

  await grid.locator('.mx-pivot-grid__chooser-button').click();
  await open();
  check('pivotgrid chooser: the panel’s button opens it with every field, checked while in an area', (await listed()) === 'Region✓,City,Product✓,Year,Amount✓,Units', await listed());
  check('pivotgrid chooser: its areas are the pivot’s', (await windowAreas()) === 'filter:  | data: Amount | column: Product | row: Region', await windowAreas());
  await option('City').click();
  check('pivotgrid chooser: a field checked goes into the row fields at once', await until(pivotAreas, (p) => p.endsWith('row: Region City')), await pivotAreas());
  await option('Product').click();
  check('pivotgrid chooser: a field unchecked leaves its area at once', await until(pivotAreas, (p) => p.includes('column:  |')), await pivotAreas());
  await page.keyboard.press('Escape');
  // The browser gives the focus back as the dialog closes and tells of it a moment later: the window leaves the page then.
  const gone = await page.waitForSelector(win, { state: 'detached', timeout: 2000 }).then(() => true, () => false);
  const backTo = await page.evaluate(() => document.activeElement?.getAttribute('aria-label'));
  check('pivotgrid chooser: Escape closes it and gives the focus back to its button', gone && backTo === 'Field chooser', `gone ${gone}, focus on ${backTo}`);

  await page.getByRole('button', { name: 'With OK' }).click();
  await page.getByRole('button', { name: 'Stacked' }).click();
  await page.getByRole('button', { name: 'Open the field chooser' }).click();
  await open();
  const layout = await page.locator(`${win} .mx-pivot-grid__chooser`).getAttribute('data-layout');
  check('pivotgrid chooser: the stacked layout', layout === 'stacked', layout);
  await option('Units').click();
  check('pivotgrid chooser: with OK, a change shows in the window only', (await until(windowAreas, (a) => a.includes('data: Amount Units'))) && !(await pivotAreas()).includes('Units'), `${await windowAreas()} / ${await pivotAreas()}`);
  for (const theme of ['light', 'dark']) {
    await useTheme(page, theme);
    await page.addScriptTag({ content: axeSource });
    const violations = await page.evaluate(async () => (await window.axe.run(document)).violations.map((v) => `${v.id}: ${v.nodes.slice(0, 2).map((n) => n.target.join(' ')).join(' | ')}`));
    check(`pivotgrid chooser: axe clean with the window open in ${theme}`, violations.length === 0, violations.join(' ;; '));
  }
  await useTheme(page, null);
  await page.locator(`${win} .mx-pivot-grid__dismiss`).click();
  check('pivotgrid chooser: Cancel leaves the pivot as it was', (await until(() => page.locator(win).count(), (n) => n === 0)) && !(await pivotAreas()).includes('Units'), await pivotAreas());
  await page.getByRole('button', { name: 'Open the field chooser' }).click();
  await open();
  await option('Units').click();
  await page.locator(`${win} .mx-pivot-grid__apply`).click();
  check('pivotgrid chooser: OK gives the pivot the arrangement', await until(pivotAreas, (p) => p.includes('data: Amount Units')), await pivotAreas());
  check('pivotgrid chooser: no page errors', errors.length === 0, errors.slice(0, 3).join(' | '));
}
