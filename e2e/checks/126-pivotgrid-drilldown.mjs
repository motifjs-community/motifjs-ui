/**
 * Real-browser checks of the PivotGrid drill-down page: a double click on a cell shows its sales in a window, only those
 * of its year; Enter does it from the keys; axe in both themes.
 */
import { useTheme } from '../theme.mjs';

export default async function ({ page, base, check, axeSource }) {
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));

  await page.goto(base + 'pivotgrid/drill-down', { waitUntil: 'load' });
  await page.waitForSelector('.pg-drill .mx-pivot-grid__cell', { timeout: 30000 });
  const win = page.locator('.pg-drill-window');
  // The first data cell of a member row in the column of a year: Aegean in 2024.
  const cell = page.locator('.pg-drill .mx-pivot-grid__body > .mx-pivot-grid__row[data-kind="member"] .mx-pivot-grid__cell').first();
  const text = (await cell.textContent()).trim();
  await cell.dblclick();
  await win.waitFor({ state: 'visible', timeout: 10000 }).catch(() => {});
  check('pivotgrid drill-down: a double click shows the cell in a window', (await win.isVisible()) && (await win.textContent()).includes(text), text);
  const dates = async () => {
    for (let i = 0; i < 50; i++) {
      const found = await win.locator('.mx-data-grid__row [role="gridcell"]:first-child').allTextContents();
      if (found.length) return found.map((t) => t.trim());
      await page.waitForTimeout(100);
    }
    return [];
  };
  const shown = await dates();
  // The grid writes dates short: 12/31/24.
  check('pivotgrid drill-down: the window lists the sales of the cell, of its year only', shown.length > 3 && shown.every((d) => /\/(20)?24$/.test(d)), shown.slice(0, 4).join(', '));
  const close = () => win.locator('.mx-form__close').click();
  await close();
  await win.waitFor({ state: 'hidden', timeout: 5000 }).catch(() => {});
  check('pivotgrid drill-down: the window closes', !(await win.isVisible()));

  // From the keys: Enter on the active cell.
  await cell.click();
  await page.keyboard.press('Enter');
  await win.waitFor({ state: 'visible', timeout: 10000 }).catch(() => {});
  check('pivotgrid drill-down: Enter on a cell shows it too', await win.isVisible());
  await close();
  await win.waitFor({ state: 'hidden', timeout: 5000 }).catch(() => {});

  for (const theme of ['light', 'dark']) {
    await useTheme(page, theme);
    await page.addScriptTag({ content: axeSource });
    const violations = await page.evaluate(async () => (await window.axe.run(document.querySelector('.docs-article'))).violations.map((v) => `${v.id}: ${v.nodes.slice(0, 2).map((n) => n.target.join(' ')).join(' | ')}`));
    check(`pivotgrid drill-down: axe clean in ${theme}`, violations.length === 0, violations.join(' ;; '));
  }
  await useTheme(page, null);
  check('pivotgrid drill-down: no page errors', errors.length === 0, errors.slice(0, 3).join(' | '));
}
