/**
 * Real-browser checks of check box columns in DataGrid (`booleanDisplay: 'check'`, `toggleable`): a click on a cell's
 * box saves its row at once, Space toggles the active cell, a box on a selected row gives its value to every selected
 * row, the header box checks and unchecks every row without sorting, an empty value cycles through indeterminate, batch
 * mode keeps the change for "Save changes", and axe is clean in light and dark.
 */

export default async function ({ page, base, check, axeSource }) {
  await page.goto(base + 'datagrid/editing', { waitUntil: 'load' });
  const section = page.locator('section[aria-labelledby="check-columns"]');
  const grid = section.locator('.mx-data-grid').first();
  const log = section.locator('.dg-check-log');
  await grid.locator('.mx-data-grid__body [data-display="check"]').first().waitFor();
  await grid.scrollIntoViewIfNeeded();
  await page.waitForTimeout(300);

  /** The visible body rows, in their order. */
  const row = (i) => grid.locator(`.mx-data-grid__body > .mx-data-grid__row:not([hidden])[aria-rowindex="${i + 2}"]`);
  const box = (i, field) => row(i).locator(`[data-field="${field}"] .mx-data-grid__value-check`);
  const state = (i, field) => box(i, field).getAttribute('aria-checked');
  /** Waits until no row is being saved. */
  const settled = () => page.waitForFunction((g) => !document.querySelector(g)?.querySelector('[data-status="saving"]'), 'section[aria-labelledby="check-columns"] .mx-data-grid', { timeout: 5000 });

  const cellMark = await row(0).locator('[data-field="paid"]').getAttribute('data-display');
  check('a yes/no column shows check boxes, not text', cellMark === 'check' && (await box(0, 'paid').getAttribute('role')) === 'checkbox');

  // A click on a cell's box: toggled and saved at once.
  const before = await state(0, 'paid');
  await box(0, 'paid').click();
  const after = await state(0, 'paid');
  await settled();
  await page.waitForTimeout(100);
  const said = await log.textContent();
  check('a click on the box toggles it and saves the row at once', before !== after && /paid → (true|false|indeterminate) on 1 row\(s\)/.test(said) && /saved: paid/.test(said), `${before} → ${after}; ${said}`);

  // Space on the active cell.
  await row(3).locator('[data-field="city"]').click();
  await page.keyboard.press('ArrowRight');
  const spaceBefore = await state(3, 'paid');
  await page.keyboard.press('Space');
  const spaceAfter = await state(3, 'paid');
  await settled();
  check('Space toggles the active cell', spaceBefore !== spaceAfter, `${spaceBefore} → ${spaceAfter}`);

  // A box on a selected row gives its value to every selected row.
  for (const i of [5, 6, 7]) await row(i).locator('[data-field="mx:select"] [role="checkbox"]').click();
  await page.waitForTimeout(100);
  // Three states are on in the example: unchecked, checked, indeterminate.
  const target = { false: 'true', true: 'mixed', mixed: 'false' }[await state(6, 'paid')];
  await box(6, 'paid').click();
  const bulk = [await state(5, 'paid'), await state(6, 'paid'), await state(7, 'paid')];
  await settled();
  const selectedAfter = await grid.locator('.mx-data-grid__body > .mx-data-grid__row[data-selected]:not([hidden])').count();
  check('a box on a selected row gives its value to every selected row', bulk.every((v) => v === target) && /on [3-9] row\(s\)/.test(await log.textContent()), `${target}: ${bulk}; ${await log.textContent()}`);
  check('…and the selection stays', selectedAfter >= 3, String(selectedAfter));
  for (const i of [5, 6, 7]) await row(i).locator('[data-field="mx:select"] [role="checkbox"]').click();
  await page.waitForTimeout(100);

  // The header box: indeterminate while some rows are checked, then every row, without sorting.
  const header = grid.locator('.mx-data-grid__header-cell[data-field="paid"]');
  const headerBox = header.locator('.mx-data-grid__header-check');
  const mixed = await headerBox.getAttribute('aria-checked');
  check('the header box is indeterminate while some rows are checked', mixed === 'mixed' && (await headerBox.getAttribute('aria-label')) === 'Paid, every row', `${mixed} ${await headerBox.getAttribute('aria-label')}`);
  await headerBox.hover();
  await headerBox.click();
  await settled();
  await page.waitForTimeout(100);
  const all = await grid.evaluate((g) => [...g.querySelectorAll('.mx-data-grid__body > .mx-data-grid__row:not([hidden]) [data-field="paid"] .mx-data-grid__value-check')].map((b) => b.getAttribute('aria-checked')));
  check('a click on the header box checks every row', (await headerBox.getAttribute('aria-checked')) === 'true' && all.length > 5 && all.every((v) => v === 'true'), JSON.stringify(all));
  check('…without sorting the column', (await header.getAttribute('aria-sort')) === null || (await header.getAttribute('aria-sort')) === 'none');
  await headerBox.click();
  await settled();
  await page.waitForTimeout(100);
  const none = await grid.evaluate((g) => [...g.querySelectorAll('.mx-data-grid__body > .mx-data-grid__row:not([hidden]) [data-field="paid"] .mx-data-grid__value-check')].map((b) => b.getAttribute('aria-checked')));
  check('…and again unchecks them', (await headerBox.getAttribute('aria-checked')) === 'false' && none.every((v) => v === 'false'), JSON.stringify(none));

  // Three states: unchecked, checked, indeterminate.
  let i = 0;
  while (i < 20 && (await state(i, 'urgent')) !== 'false') i++;
  const cycle = [await state(i, 'urgent')];
  for (let n = 0; n < 3; n++) {
    await box(i, 'urgent').click();
    cycle.push(await state(i, 'urgent'));
    await settled();
  }
  check('an empty value cycles through indeterminate', cycle.join() === 'false,true,mixed,false', cycle.join());

  // Batch mode keeps the change for "Save changes".
  await section.getByRole('checkbox', { name: 'Batch' }).click();
  await grid.locator('.mx-data-grid__body [data-display="check"]').first().waitFor();
  await page.waitForTimeout(600);
  await box(1, 'paid').click();
  await page.waitForTimeout(600);
  const status = await row(1).getAttribute('data-status');
  const save = grid.getByRole('button', { name: 'Save changes' });
  check('in batch mode the row waits as changed', status === 'changed' && (await save.isEnabled()), String(status));
  await save.click();
  await settled();
  await page.waitForTimeout(200);
  check('…until "Save changes"', (await row(1).getAttribute('data-status')) === null, String(await row(1).getAttribute('data-status')));
  await section.getByRole('checkbox', { name: 'Batch' }).click();

  // axe in light and dark.
  await page.addScriptTag({ content: axeSource });
  for (const theme of ['light', 'dark']) {
    await page.evaluate((t) => localStorage.setItem('mx-docs-theme', t), theme);
    await page.reload({ waitUntil: 'load' });
    await section.locator('.mx-data-grid__body [data-display="check"]').first().waitFor();
    await page.addScriptTag({ content: axeSource });
    const v = await page.evaluate(async () => (await window.axe.run(document.querySelector('section[aria-labelledby="check-columns"]'))).violations.map((x) => x.id));
    check(`axe clean on the check box columns example (${theme})`, v.length === 0, v.join(', '));
  }
  await page.evaluate(() => localStorage.removeItem('mx-docs-theme'));
}
