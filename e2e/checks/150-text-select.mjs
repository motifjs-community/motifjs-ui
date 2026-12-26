/**
 * Real-browser checks of `--mx-text-select`: the parts whose text is not selected by default (tree rows, tabs, grid
 * headers) can be selected when a theme sets it to `text`, a drag that starts drops the selection its press made and
 * selects nothing on its way, and the drag's end gives selection back.
 */

const TEXT = ':root { --mx-text-select: text; }';
const userSelect = (loc) => loc.evaluate((el) => getComputedStyle(el).userSelect);
const selected = (page) => page.evaluate(() => document.getSelection()?.toString() ?? '');
const held = (page) => page.evaluate(() => document.documentElement.hasAttribute('data-mx-text-hold'));

export default async function ({ page, base, check }) {
  await page.goto(base + 'treeview', { waitUntil: 'load' });
  const row = page.locator('.mx-tree-view__row').first();
  await row.waitFor();
  check('by default the text of a tree row is not selected', (await userSelect(row)) === 'none');
  await page.addStyleTag({ content: TEXT });
  check('with --mx-text-select: text it is', (await userSelect(row)) === 'text', await userSelect(row));
  await page.evaluate(() => document.getSelection()?.removeAllRanges());
  const label = row.locator('.mx-tree-view__text');
  await label.scrollIntoViewIfNeeded();
  const l = await label.boundingBox();
  // Pressed on its first letter and drawn to its end.
  await page.mouse.move(l.x + 1, l.y + l.height / 2);
  await page.mouse.down();
  await page.mouse.move(l.x + l.width + 2, l.y + l.height / 2, { steps: 5 });
  await page.mouse.up();
  const word = (await label.textContent()).trim();
  check('the pointer selects the text of a tree row', (await selected(page)).trim() === word, JSON.stringify({ word, selected: await selected(page) }));

  await page.goto(base + 'tabs', { waitUntil: 'load' });
  const tab = page.locator('.mx-tabs__tab').first();
  await tab.waitFor();
  await page.addStyleTag({ content: TEXT });
  check('a tab follows the setting', (await userSelect(tab)) === 'text');

  await page.goto(base + 'datagrid/layout', { waitUntil: 'load' });
  const header = page.locator('.mx-data-grid__header-cell').first();
  await header.waitFor();
  check('a grid header is not selected by default', (await userSelect(header)) === 'none');
  await page.addStyleTag({ content: TEXT });
  check('a grid header follows the setting', (await userSelect(header)) === 'text');
  const grip = page.locator('.mx-data-grid__header-cell:has(.mx-data-grid__resize)').first().locator('.mx-data-grid__resize');
  await grip.scrollIntoViewIfNeeded();
  // Some text is selected, then a column is resized.
  await page.evaluate(() => {
    const cell = document.querySelector('.mx-data-grid__header-cell');
    if (cell) document.getSelection()?.selectAllChildren(cell);
  });
  const before = await selected(page);
  const g = await grip.boundingBox();
  await page.mouse.move(g.x + g.width / 2, g.y + g.height / 2);
  await page.mouse.down();
  await page.mouse.move(g.x + 40, g.y + g.height / 2, { steps: 5 });
  await page.mouse.move(g.x + 40, g.y + 200, { steps: 5 });
  const during = { text: await selected(page), held: await held(page) };
  await page.mouse.up();
  await page.waitForTimeout(50);
  check('a column resize drops the selection and holds the page while it runs', before.length > 0 && during.text === '' && during.held, JSON.stringify({ before, during }));
  check('when it ends the page selects again', !(await held(page)));

  await page.goto(base + 'splitter', { waitUntil: 'load' });
  await page.addStyleTag({ content: TEXT });
  const bar = page.locator('.sp-basic > .mx-splitter__handle > .mx-splitter__bar').first();
  await bar.waitFor();
  await page.locator('.sp-basic').scrollIntoViewIfNeeded();
  const b = await bar.boundingBox();
  await page.evaluate(() => document.getSelection()?.removeAllRanges());
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
  await page.mouse.down();
  // Across the panes' text, past the splitter and back.
  await page.mouse.move(b.x + b.width / 2 + 120, b.y + b.height / 2 + 40, { steps: 8 });
  await page.mouse.move(b.x - 120, b.y + b.height / 2 + 60, { steps: 8 });
  const splitDuring = { text: await selected(page), held: await held(page) };
  await page.mouse.up();
  check('a splitter drag selects nothing on its way', splitDuring.text === '' && splitDuring.held, JSON.stringify(splitDuring));
  check('and gives selection back when it ends', !(await held(page)));

  // An input keeps its own selection under a hold.
  await page.goto(base + 'textbox', { waitUntil: 'load' });
  const input = page.locator('input').first();
  await input.waitFor();
  await input.fill('hello world');
  const kept = await page.evaluate(() => {
    document.documentElement.setAttribute('data-mx-text-hold', '');
    const el = document.querySelector('input');
    const style = getComputedStyle(el).userSelect;
    document.documentElement.removeAttribute('data-mx-text-hold');
    return style;
  });
  check('an input is not held', kept === 'auto', kept);
}
