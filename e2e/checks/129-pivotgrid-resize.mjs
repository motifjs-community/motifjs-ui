/**
 * Real-browser checks of the PivotGrid's column widths (Totals and layout page): the end of a title of the corner drags a
 * column of row headers wider, the end of a column header a data field's columns, "Width" in a header's menu and the
 * arrow keys resize too, Escape takes it back; axe in both themes.
 */
import { useTheme } from '../theme.mjs';

export default async function ({ page, base, check, axeSource }) {
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));

  await page.goto(base + 'pivotgrid/layout', { waitUntil: 'load' });
  const pivot = '.pg-widths';
  await page.locator(pivot).scrollIntoViewIfNeeded();
  await page.waitForSelector(`${pivot} .mx-pivot-grid__cell`, { timeout: 30000 });
  const width = (selector, text) => page.locator(`${pivot} ${selector}`).filter({ hasText: text }).first().evaluate((el) => Math.round(el.getBoundingClientRect().width));
  const told = () => page.textContent('.pg-widths-told');

  // A title of the corner: its end drags its column of row headers.
  const city = page.locator(`${pivot} .mx-pivot-grid__corner`).filter({ hasText: 'City' }).first();
  const before = await width('.mx-pivot-grid__corner', 'City');
  const box = await city.locator('.mx-pivot-grid__resize').boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2 + 30, box.y + box.height / 2, { steps: 5 });
  await page.mouse.up();
  const after = await width('.mx-pivot-grid__corner', 'City');
  check('pivotgrid resize: the end of a title of the corner drags its column wider', after === before + 30 && (await told()) === `City: ${before + 30} px`, `${before} → ${after} · ${await told()}`);

  // A column header: every column of its data field follows.
  const columnWidth = (text) => width('.mx-pivot-grid__header[data-axis="column"]', text);
  const header = page.locator(`${pivot} .mx-pivot-grid__header[data-axis="column"]`).filter({ hasText: 'Coffee' }).first();
  const hb = await header.locator('.mx-pivot-grid__resize').boundingBox();
  await page.mouse.move(hb.x + hb.width / 2, hb.y + hb.height / 2);
  await page.mouse.down();
  await page.mouse.move(hb.x + hb.width / 2 + 20, hb.y + hb.height / 2, { steps: 4 });
  await page.mouse.up();
  const coffee = await columnWidth('Coffee');
  const figs = await columnWidth('Figs');
  check('pivotgrid resize: a column header drags every column of its data field', coffee === 140 && figs === 140 && (await told()) === 'Amount: 140 px', `Coffee ${coffee} · Figs ${figs} · ${await told()}`);

  // "Width" in the menu and the arrow keys; Escape takes it back.
  await header.click({ button: 'right' });
  await page.getByRole('menuitem', { name: 'Width' }).click();
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('Shift+ArrowRight');
  await page.keyboard.press('Enter');
  check('pivotgrid resize: “Width” and the arrow keys resize a column, Enter keeps it', (await columnWidth('Coffee')) === 151 && (await told()) === 'Amount: 151 px', await told());
  await header.click({ button: 'right' });
  await page.getByRole('menuitem', { name: 'Width' }).click();
  await page.keyboard.press('ArrowLeft');
  await page.keyboard.press('ArrowLeft');
  const shrunk = await columnWidth('Coffee');
  await page.keyboard.press('Escape');
  check('pivotgrid resize: Escape takes a width back', shrunk === 131 && (await columnWidth('Coffee')) === 151, `${shrunk} → ${await columnWidth('Coffee')}`);

  // Narrow columns: the headers' text wraps and their row grows, and keeps one line with the switch off.
  const height = (text) => page.locator(`${pivot} .mx-pivot-grid__header[data-axis="column"]`).filter({ hasText: text }).first().evaluate((el) => Math.round(el.getBoundingClientRect().height));
  // The lines a header's text takes: its height over its line height.
  const linesOf = (text) =>
    page
      .locator(`${pivot} .mx-pivot-grid__header[data-axis="column"]`)
      .filter({ hasText: text })
      .first()
      .locator('.mx-pivot-grid__text')
      .evaluate((el) => Math.round(el.getBoundingClientRect().height / parseFloat(getComputedStyle(el).lineHeight)));
  const single = await height('Olive oil');
  const hb2 = await header.locator('.mx-pivot-grid__resize').boundingBox();
  await page.mouse.move(hb2.x + hb2.width / 2, hb2.y + hb2.height / 2);
  await page.mouse.down();
  await page.mouse.move(hb2.x + hb2.width / 2 - 120, hb2.y + hb2.height / 2, { steps: 6 });
  await page.mouse.up();
  const wrapped = await height('Olive oil');
  const lines = await linesOf('Olive oil');
  check('pivotgrid wrap: narrow column headers wrap, their row as tall as it takes', (await columnWidth('Olive oil')) === 60 && lines >= 2 && wrapped > single, `${await columnWidth('Olive oil')} px wide, ${lines} lines, ${single} → ${wrapped} px tall`);
  await page.getByRole('checkbox', { name: 'Wrap column headers' }).uncheck();
  await page.waitForTimeout(200);
  check('pivotgrid wrap: without wrapColumnHeaders a header keeps one line', (await height('Olive oil')) === single && (await linesOf('Olive oil')) === 1, `${await height('Olive oil')} px, ${await linesOf('Olive oil')} lines`);

  for (const theme of ['light', 'dark']) {
    await useTheme(page, theme);
    await page.addScriptTag({ content: axeSource });
    const violations = await page.evaluate(async () => (await window.axe.run(document.querySelector('section[aria-labelledby="widths"]'))).violations.map((v) => `${v.id}: ${v.nodes.slice(0, 2).map((n) => n.target.join(' ')).join(' | ')}`));
    check(`pivotgrid resize: axe clean in ${theme}`, violations.length === 0, violations.join(' ;; '));
  }
  await useTheme(page, null);
  check('pivotgrid resize: no page errors', errors.length === 0, errors.slice(0, 3).join(' | '));
}
