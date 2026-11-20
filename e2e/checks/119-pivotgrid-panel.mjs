/**
 * Real-browser checks of the PivotGrid field panel: a press turns a field's order, the keys move a chip and its menu
 * moves it to another area with the focus kept, a drag lands a chip in another area with its ghost and mark, code
 * arranges a field, a new list of fields starts again, axe in both themes.
 */
import { useTheme } from '../theme.mjs';

export default async function ({ page, base, check, axeSource }) {
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.goto(base + 'pivotgrid/panel', { waitUntil: 'load' });
  const grid = page.locator('.pg-panel');
  await grid.locator('.mx-pivot-grid__cell').first().waitFor({ timeout: 30000 });
  await grid.scrollIntoViewIfNeeded();
  const panel = () => grid.evaluate((g) => [...g.querySelectorAll('.mx-pivot-grid__field-area')].map((a) => `${a.dataset.area}: ${[...a.querySelectorAll('.mx-pivot-grid__field-chip')].map((c) => c.textContent.trim() + (c.dataset.sort === 'desc' ? '↓' : '')).join(' ')}`).join(' | '));
  const firstRow = () => grid.evaluate((g) => [...g.querySelectorAll('.mx-pivot-grid__body > .mx-pivot-grid__row')].sort((a, b) => a.getAttribute('aria-rowindex') - b.getAttribute('aria-rowindex'))[0]?.firstElementChild?.textContent.trim());
  const chip = (t) => grid.locator('.mx-pivot-grid__field-chip', { hasText: t }).first();
  const focused = () => page.evaluate(() => document.activeElement?.textContent?.trim());
  const until = async (read, test) => {
    for (let i = 0; i < 40; i++) {
      if (test(await read())) return true;
      await page.waitForTimeout(100);
    }
    return false;
  };

  check('pivotgrid panel: a chip per field in its area', (await panel()) === 'filter: Product | data: Amount | column: Year | row: Region City', await panel());
  const caption = await grid.locator(".mx-pivot-grid__field-area[data-area='row']").evaluate((a) => document.getElementById(a.getAttribute('aria-labelledby'))?.textContent);
  check('pivotgrid panel: an area is named by its caption', caption === 'Row fields', caption);

  await chip('Region').click();
  check('pivotgrid panel: pressing a row field turns its order around', (await until(firstRow, (r) => r === 'Mediterranean')) && (await panel()).includes('Region↓'), `${await firstRow()} ${await panel()}`);

  await chip('Region').focus();
  await page.keyboard.press('Shift+ArrowRight');
  check('pivotgrid panel: Shift and an arrow move the chip along its area, focus kept', (await until(panel, (p) => p.endsWith('row: City Region↓'))) && (await focused()) === 'Region', `${await panel()} / ${await focused()}`);
  const live = await grid.locator('.mx-pivot-grid__field-panel [aria-live]').textContent();
  check('pivotgrid panel: the move is announced', live === 'Region: Row fields, position 2 of 2', live);

  await chip('Year').focus();
  await page.keyboard.press('Alt+ArrowDown');
  await page.waitForSelector('.mx-pivot-grid__menu [role^="menuitem"]', { state: 'visible', timeout: 3000 }).catch(() => {});
  const items = await page.evaluate(() => [...document.querySelectorAll('.mx-pivot-grid__menu [role^="menuitem"]')].filter((i) => i.offsetParent).map((i) => i.textContent.trim()));
  check('pivotgrid panel: Alt and Down open the chip menu', items.join() === 'Sort ascending,Sort descending,Filter values,Move to filter fields,Move to data fields,Move to row fields,Move earlier,Move later,Take out', items.join());
  await page.getByRole('menuitem', { name: 'Move to row fields' }).click();
  check('pivotgrid panel: the menu moves the field to another area', await until(panel, (p) => p.endsWith('row: City Region↓ Year')), await panel());
  check('pivotgrid panel: the chip in its new area keeps the focus', (await until(focused, (f) => f === 'Year')) && (await page.evaluate(() => document.activeElement.classList.contains('mx-pivot-grid__field-chip'))), await focused());

  const from = await chip('Product').boundingBox();
  const to = await grid.locator(".mx-pivot-grid__field-area[data-area='column']").boundingBox();
  await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
  await page.mouse.down();
  await page.mouse.move(from.x + 30, from.y + 12, { steps: 4 });
  await page.mouse.move(to.x + to.width - 8, to.y + to.height / 2, { steps: 8 });
  await page.waitForTimeout(100);
  const during = await grid.evaluate((g) => {
    const ghost = g.querySelector('.mx-pivot-grid__ghost .mx-pivot-grid__field-chip-text');
    return { ghost: !!ghost, whole: ghost ? ghost.scrollWidth <= ghost.clientWidth : false, drop: g.querySelector('.mx-pivot-grid__field-area[data-drop]')?.dataset.area, mark: !!g.querySelector('.mx-pivot-grid__field-drop:not([hidden])') };
  });
  check('pivotgrid panel: a dragged chip has a ghost with its whole text, and the area it would land in is marked', during.ghost && during.whole && during.drop === 'column' && during.mark, JSON.stringify(during));
  await page.mouse.up();
  check('pivotgrid panel: the dragged chip lands in the area', await until(panel, (p) => p.startsWith('filter:  | data: Amount | column: Product |')), await panel());
  check('pivotgrid panel: the ghost goes', (await grid.locator('.mx-pivot-grid__ghost').count()) === 0);
  const told = await page.locator('.pg-panel-told').textContent();
  check('pivotgrid panel: onFieldsChanged tells the arrangement', told.includes('Product in column') && told.includes('Year in row'), told);

  // The header filter: the funnel opens it, a choice applied keeps those regions, the chip shows the filter.
  await chip('City').locator('.mx-pivot-grid__field-chip-filter').click();
  const window = page.locator('.mx-pivot-grid__values:not([hidden])');
  await window.locator('[role="option"]').first().waitFor({ timeout: 5000 }).catch(() => {});
  const values = await window.locator('[role="option"]').allTextContents();
  const plain = values.map((v) => v.replace(/\s+/g, ''));
  check('pivotgrid panel: the funnel opens the field’s values with their rows', plain.length === 9 && plain[0] === 'Selectall' && plain[1] === 'Ankara2,500', plain.join(' | '));
  await window.locator('[role="option"]', { hasText: 'Ankara' }).click();
  await window.locator('[role="option"]', { hasText: 'Konya' }).click();
  await window.locator('.mx-pivot-grid__apply').click();
  const kept = () => grid.evaluate((g) => [...g.querySelectorAll('.mx-pivot-grid__body > .mx-pivot-grid__row')].map((r) => r.firstElementChild?.textContent.trim()).filter((t) => t && !t.startsWith('Grand')).sort().join());
  check('pivotgrid panel: the values chosen filter the pivot', await until(kept, (k) => k === 'Ankara,Konya'), await kept());
  check('pivotgrid panel: the chip reads as filtered', (await chip('City').getAttribute('aria-label'))?.endsWith(', filtered'), await chip('City').getAttribute('aria-label'));
  await chip('City').focus();
  await page.keyboard.press('Shift+F10');
  await page.getByRole('menuitem', { name: 'Filter values' }).click();
  await window.locator('[role="option"]').first().waitFor({ timeout: 5000 }).catch(() => {});
  await page.keyboard.press('Escape');
  check('pivotgrid panel: the menu opens the filter too, and Escape gives the focus back to the chip', await until(focused, (f) => f === 'City'), await focused());

  await page.getByRole('button', { name: 'Units into the data fields' }).click();
  check('pivotgrid panel: fieldOption moves a field from code', await until(panel, (p) => p.includes('data: Amount Units')), await panel());
  await page.getByRole('button', { name: 'Start again' }).click();
  check('pivotgrid panel: a new list of fields starts again', await until(panel, (p) => p === 'filter: Product | data: Amount | column: Year | row: Region City'), await panel());

  for (const theme of ['light', 'dark']) {
    await useTheme(page, theme);
    await page.addScriptTag({ content: axeSource });
    const violations = await page.evaluate(async () => (await window.axe.run(document.querySelector('.docs-article'))).violations.map((v) => `${v.id}: ${v.nodes.slice(0, 2).map((n) => n.target.join(' ')).join(' | ')}`));
    check(`pivotgrid panel: axe clean in ${theme}`, violations.length === 0, violations.join(' ;; '));
  }
  await useTheme(page, null);
  check('pivotgrid panel: no page errors', errors.length === 0, errors.slice(0, 3).join(' | '));
}
