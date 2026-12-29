/**
 * Real-browser checks of the PivotGrid state and cell selection: a range drawn by dragging, run with Shift and a press
 * or the keys, Ctrl+A and Escape, a drag past the bottom edge scrolling the table, Ctrl+C read back from the clipboard as
 * text and a table, no selection without `cellSelection`, the state kept under `layoutKey` over a reload and dropped
 * with `resetState()`, axe with a range in both themes.
 */
import { framesDrawn } from '../frames.mjs';
import { useTheme } from '../theme.mjs';

export default async function ({ page, base, check, axeSource }) {
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.context().grantPermissions(['clipboard-read', 'clipboard-write'], { origin: base });
  await page.goto(base + 'pivotgrid/state', { waitUntil: 'load' });
  const sel = page.locator('.pg-selection');
  await sel.locator('.mx-pivot-grid__cell').first().waitFor({ timeout: 30000 });
  await sel.scrollIntoViewIfNeeded();
  const viewport = sel.locator('.mx-pivot-grid__viewport');
  const cell = (name) => sel.locator(`.mx-pivot-grid__cell[aria-label^="${name},"]`).first();
  const count = async () => Number(/^(\d+) cells selected/.exec(await page.locator('.pg-selection-note').textContent())?.[1] ?? -1);
  const middle = async (locator) => {
    const b = await locator.boundingBox();
    return { x: b.x + b.width / 2, y: b.y + b.height / 2 };
  };
  const clipboard = async () => {
    for (let i = 0; i < 40; i++) {
      const found = await page.evaluate(async () => {
        const out = {};
        for (const item of await navigator.clipboard.read()) for (const type of item.types) out[type] = await (await item.getType(type)).text();
        return out['text/plain'] ? out : null;
      });
      if (found) return found;
      await page.waitForTimeout(50);
    }
    return null;
  };

  const from = await middle(cell('Aegean, Coffee'));
  const to = await middle(cell('Central Anatolia, Figs'));
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await page.mouse.move(to.x, to.y, { steps: 8 });
  await page.mouse.up();
  check('pivotgrid selection: a drag draws a range over the cells', (await count()) === 6, String(await count()));
  const selected = await sel.locator('.mx-pivot-grid__cell[aria-selected="true"]').count();
  check('pivotgrid selection: the grid is multiselectable and the cells of the range are selected', (await viewport.getAttribute('aria-multiselectable')) === 'true' && selected === 6, String(selected));

  await cell('Aegean, Coffee').click();
  await cell('Black Sea, Hazelnuts').click({ modifiers: ['Shift'] });
  check('pivotgrid selection: Shift and a press run the range to the cell pressed', (await count()) === 6, String(await count()));
  await page.keyboard.press('Shift+ArrowDown');
  await page.keyboard.press('Shift+Home');
  check('pivotgrid selection: Shift with the keys runs it among the data cells', (await count()) === 3, String(await count()));

  await page.evaluate(() => navigator.clipboard.writeText(''));
  await page.keyboard.press('Control+c');
  const copied = await clipboard();
  const lines = copied?.['text/plain']?.split('\r\n') ?? [];
  check(
    'pivotgrid selection: Ctrl+C copies the range under its columns’ names and beside its rows’, as text and a table',
    lines.length === 4 && lines[0] === 'Region › City\tCoffee' && lines[3].startsWith('Central Anatolia\t') && /^<table><thead><tr><th>Region › City<\/th><th>Coffee<\/th>/.test(copied?.['text/html'] ?? ''),
    JSON.stringify(copied).slice(0, 200),
  );

  await page.keyboard.press('Control+a');
  check('pivotgrid selection: Ctrl+A selects every data cell', (await count()) === 36, String(await count()));
  await page.keyboard.press('Escape');
  check('pivotgrid selection: Escape clears the ranges', (await count()) === 0, String(await count()));

  // Every region open: more rows than the table shows, and a drag past its bottom edge scrolls it.
  await sel.locator('.mx-pivot-grid__header', { hasText: /^Aegean$/ }).first().click({ button: 'right' });
  await page.locator('.pg-selection > .mx-context-menu > .mx-popup:popover-open .mx-menu__item', { hasText: 'Expand all' }).click();
  await page.waitForTimeout(300);
  const box = await viewport.boundingBox();
  const start = await middle(sel.locator('.mx-pivot-grid__cell[aria-label]').first());
  await page.mouse.move(start.x, start.y);
  await page.mouse.down();
  await page.mouse.move(start.x, box.y + box.height - 4, { steps: 6 });
  await page.waitForTimeout(1200);
  await page.mouse.up();
  const top = await viewport.evaluate((v) => v.scrollTop);
  check('pivotgrid selection: a drag past the bottom edge scrolls the table and the range follows', top > 0 && (await count()) > 10, `${top} / ${await count()}`);

  for (const theme of ['light', 'dark']) {
    await useTheme(page, theme);
    await page.addScriptTag({ content: axeSource });
    const violations = await page.evaluate(async () => (await window.axe.run(document.querySelector('.pg-selection'))).violations.map((v) => `${v.id}: ${v.nodes.slice(0, 2).map((n) => n.target.join(' ')).join(' | ')}`));
    check(`pivotgrid selection: axe clean with a range in ${theme}`, violations.length === 0, violations.join(' ;; '));
  }
  await useTheme(page, null);

  await page.getByRole('button', { name: 'None' }).click();
  await viewport.evaluate((v) => (v.scrollTop = 0));
  await page.waitForTimeout(200);
  await framesDrawn(page);
  await sel.locator('.mx-pivot-grid__cell[aria-label]').first().click();
  check('pivotgrid selection: none without cellSelection', (await count()) === 0 && (await viewport.getAttribute('aria-multiselectable')) === null && (await sel.locator('.mx-pivot-grid__cell[aria-selected]').count()) === 0);

  // The state, kept under layoutKey over a reload.
  const state = page.locator('.pg-state');
  await state.scrollIntoViewIfNeeded();
  await state.locator('.mx-pivot-grid__header[data-expandable]', { hasText: /^Aegean$/ }).first().click();
  await page.waitForTimeout(300);
  const before = await page.locator('.pg-state-json').textContent();
  await page.reload({ waitUntil: 'load' });
  await page.locator('.pg-state .mx-pivot-grid__cell').first().waitFor({ timeout: 30000 });
  const open = await page.locator('.pg-state .mx-pivot-grid__header[aria-expanded="true"]', { hasText: 'Aegean' }).count();
  const after = await page.locator('.pg-state-json').textContent();
  check('pivotgrid state: what the user opened is kept over a reload', open === 1 && before === after && JSON.parse(after).expanded.row.members.length === 1, after.slice(0, 160));
  await page.locator('.pg-state').scrollIntoViewIfNeeded();
  await page.getByRole('button', { name: 'Start again' }).click();
  await page.waitForTimeout(300);
  const kept = await page.evaluate(() => localStorage.getItem('motifx-ui:pivot-grid:docs-pivotgrid-state'));
  check('pivotgrid state: resetState goes back to the fields and forgets what was kept', kept === null && (await page.locator('.pg-state .mx-pivot-grid__header[aria-expanded="true"]').count()) === 0, String(kept));
  check('pivotgrid state: no page errors', errors.length === 0, errors.slice(0, 3).join(' | '));
}
