/**
 * Real-browser checks of a compact DataGrid (`settings.density`) in every design language: its rows, header and filter
 * row are one tight height, the last row scrolls into view whole, an editor fits its cell, and the user's choice from
 * the column menu goes in the layout.
 */
const ROWS = { fluent: 32, material: 36, lilac: 28, lounge: 28, tactile: 28 };

import { framesDrawn } from '../frames.mjs';

export default async function ({ page, base, check, axeSource }) {
  try {
    for (const [language, height] of Object.entries(ROWS)) {
      await page.goto(base, { waitUntil: 'load' });
      await page.evaluate((l) => localStorage.setItem('mx-docs-design-language', l), language);
      await page.goto(base + 'datagrid/layout', { waitUntil: 'load' });
      const section = page.locator('section[aria-labelledby="density"]');
      const grid = section.locator('.mx-data-grid').first();
      await grid.waitFor();
      await grid.scrollIntoViewIfNeeded();
      await page.waitForTimeout(400);
      const sizes = await grid.evaluate((g) => {
        const rows = [...g.querySelectorAll('[role="row"]')].slice(0, 6).map((r) => Math.round(r.getBoundingClientRect().height));
        return { density: g.getAttribute('data-density'), rows };
      });
      check(`${language}: a compact grid's header, filter row and rows are ${height}px`, sizes.density === 'compact' && sizes.rows.every((h) => h === height), JSON.stringify(sizes));

      // The rows are counted at that height: the last one scrolls into view whole.
      const viewport = grid.locator('.mx-data-grid__viewport');
      await viewport.evaluate((v) => (v.scrollTop = v.scrollHeight));
      await page.waitForTimeout(300);
      const last = await grid.evaluate((g) => {
        const v = g.querySelector('.mx-data-grid__viewport').getBoundingClientRect();
        const rows = [...g.querySelectorAll('.mx-data-grid__body > .mx-data-grid__row:not([hidden])')];
        const row = rows.sort((a, b) => Number(b.getAttribute('aria-rowindex')) - Number(a.getAttribute('aria-rowindex')))[0];
        const name = row?.querySelector('[data-field="customer"]')?.textContent;
        return row ? { index: row.getAttribute('aria-rowindex'), count: g.querySelector('[aria-rowcount]')?.getAttribute('aria-rowcount'), name, bottom: Math.round(row.getBoundingClientRect().bottom), viewport: Math.round(v.bottom) } : null;
      });
      check(`${language}: the last row scrolls into view whole`, !!last && last.index === last.count && last.bottom <= last.viewport, JSON.stringify(last));
      await viewport.evaluate((v) => (v.scrollTop = 0));
      await page.waitForTimeout(200);
      await framesDrawn(page);

      // An editor in a cell stays inside its row.
      const cell = grid.locator('.mx-data-grid__body .mx-data-grid__row[aria-rowindex="3"] [data-field="customer"]');
      await cell.click();
      await page.keyboard.press('F2');
      const editor = page.locator('.mx-field[data-in-cell]').first();
      await editor.waitFor();
      const fit = await editor.evaluate((f, h) => ({ box: Math.round(f.querySelector('.mx-field__box').getBoundingClientRect().height), row: h }), height);
      check(`${language}: an editor fits its compact row`, fit.box <= fit.row, JSON.stringify(fit));
      await page.keyboard.press('Escape');
    }

    // The user's choice: "Compact rows" in the column menu, unchecked to go back to standard rows.
    const section = page.locator('section[aria-labelledby="density"]');
    const grid = section.locator('.mx-data-grid').first();
    await grid.locator('[role="columnheader"]').filter({ hasText: 'Customer' }).first().focus();
    await page.keyboard.press('Alt+ArrowDown');
    const item = page.getByRole('menuitemcheckbox', { name: 'Compact rows' });
    await item.waitFor();
    check('the column menu says the rows are compact', (await item.getAttribute('aria-checked')) === 'true');
    await item.click();
    await page.waitForTimeout(300);
    check('…and unchecked, the rows are standard and the layout keeps the choice', (await grid.getAttribute('data-density')) === null && (await section.locator('output').textContent()) === 'The user chose standard');

    await page.addScriptTag({ content: axeSource });
    const v = await page.evaluate(async () => (await window.axe.run(document.querySelector('section[aria-labelledby="density"]'))).violations.map((x) => x.id));
    check('axe clean on the density example', v.length === 0, v.join(', '));
  } finally {
    await page.evaluate(() => localStorage.removeItem('mx-docs-design-language'));
  }
}
