/**
 * Real-browser checks of `--mx-text-select`: the parts whose text is not selected by default (tree rows, tabs, grid
 * headers) can be selected when a theme sets it to `text`, a drag that starts drops the selection its press made and
 * selects nothing on its way, and the drag's end gives selection back. With every text of the page selectable, each kind
 * of drag of the kit selects nothing, from a plain press and from one that selected a word already (a double click).
 */
import { framesDrawn } from '../frames.mjs';

const TEXT = ':root { --mx-text-select: text; }';
const userSelect = (loc) => loc.evaluate((el) => getComputedStyle(el).userSelect);
const selected = (page) => page.evaluate(() => document.getSelection()?.toString() ?? '');
/** Whether a selection that starts now is stopped. */
const held = (page) => page.evaluate(() => !document.body.dispatchEvent(new Event('selectstart', { bubbles: true, cancelable: true })));

/** A page, what is dragged there and what is done first to have it there. */
const DRAGS = [
  ['splitter', '.mx-splitter__bar'],
  ['datagrid/layout', '.mx-data-grid__resize'],
  ['datagrid/layout', '[data-field="customer"] .mx-data-grid__title'],
  ['datagrid/drag', '.mx-data-grid__body [data-field="mx:drag"]'],
  ['datagrid/bands', '.mx-data-grid__band .mx-data-grid__title'],
  ['datagrid/grouping', '.mx-data-grid__chip-text'],
  ['datagrid/drag-select', '.mx-data-grid__body .mx-data-grid__cell'],
  ['pivotgrid/panel', '.mx-pivot-grid__field-chip-text'],
  ['pivotgrid/layout', '.mx-pivot-grid__resize'],
  ['draggable', '.mx-draggable'],
  ['resizable', '.mx-resizable__handle'],
  ['sortable', '.mx-sortable__item'],
  ['tileview', '.tv-order .mx-tile-view__tile'],
  ['tabdocs/drag', '[role=tab]'],
  ['tabdocs/dock', '.mx-tabdocs__sash'],
  ['layout', '.mx-split-container__splitter'],
  ['scheduler/editing', '.mx-scheduler__layer .mx-scheduler__appointment'],
  ['scheduler/timeline', '.mx-scheduler__line .mx-scheduler__appointment'],
  ['window', '.win-notes .mx-form__title', (page) => page.locator('section[aria-labelledby="frame"]').getByRole('button', { name: 'Open notes' }).click()],
  ['htmleditor', '.mx-html-editor__handle[data-corner="end-end"]', (page) => page.locator('section[aria-labelledby="resize"] .mx-html-editor__surface img').click()],
];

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

  for (const [path, what, first] of DRAGS) {
    const name = `${path}, ${what.split(' ').pop()}`;
    await page.goto(base + path, { waitUntil: 'load' });
    await first?.(page);
    await page.locator(what).first().waitFor({ state: 'attached', timeout: 8000 }).catch(() => {});
    await page.addStyleTag({ content: '* { user-select: text !important; }' });
    for (const double of [false, true]) {
      // One of them the pointer can press, in view: a place on it nothing else is over.
      await page.evaluate((what) => [...document.querySelectorAll(what)].find((el) => el.checkVisibility())?.scrollIntoView({ block: 'center', behavior: 'instant' }), what);
      await framesDrawn(page);
      const at = await page.evaluate((what) => {
        for (const el of document.querySelectorAll(what)) {
          if (!el.checkVisibility()) continue;
          const r = el.getBoundingClientRect();
          const x = r.left + Math.min(r.width / 2, 30);
          const y = r.top + Math.min(r.height / 2, 30);
          if (r.width > 0 && el.contains(document.elementFromPoint(x, y))) return { x, y };
        }
        return null;
      }, what);
      if (!at) {
        check(`${name}: one to press`, false, `${await page.locator(what).count()} there`);
        break;
      }
      // Text selected before goes; an image selected in the editor stays, its handles are there while it is.
      await page.evaluate(() => String(document.getSelection()) && document.getSelection().removeAllRanges());
      await page.mouse.move(at.x, at.y);
      if (double) {
        await page.mouse.down();
        await page.mouse.up();
      }
      await page.mouse.down({ clickCount: double ? 2 : 1 });
      let most = 0;
      let holds = 0;
      for (let i = 1; i <= 14; i++) {
        await page.mouse.move(at.x + i * 9, at.y + i * 6);
        if (i < 3) continue;
        most = Math.max(most, (await selected(page)).length);
        if (await held(page)) holds++;
      }
      await page.keyboard.press('Escape');
      await page.mouse.up();
      check(`${name}: a drag from a ${double ? 'double click' : 'press'} selects no text`, holds > 0 && most === 0, JSON.stringify({ holds, most }));
      await page.waitForTimeout(100);
      check(`${name}: and the page selects again after it`, !(await held(page)));
    }
  }

  // An input keeps its own caret and selection while the window it is in is dragged.
  await page.goto(base + 'window', { waitUntil: 'load' });
  await page.locator('section[aria-labelledby="frame"]').getByRole('button', { name: 'Open notes' }).click();
  const handle = page.locator('.win-notes .mx-form__title');
  await handle.waitFor();
  await page.waitForTimeout(250);
  await page.evaluate(() => {
    const input = document.querySelector('.win-notes .mx-form__content').appendChild(document.createElement('input'));
    input.value = 'hello world';
    input.focus();
    input.setSelectionRange(2, 7);
    // The press leaves the focus where it is, as a toolbar's does.
    addEventListener('mousedown', (e) => e.preventDefault(), true);
  });
  const p = await handle.boundingBox();
  await page.mouse.move(p.x + p.width / 2, p.y + p.height / 2);
  await page.mouse.down();
  await page.mouse.move(p.x + p.width / 2 + 60, p.y + p.height / 2 + 30, { steps: 4 });
  const typing = { held: await held(page), at: await page.evaluate(() => [document.activeElement.selectionStart, document.activeElement.selectionEnd]) };
  await page.keyboard.type('X');
  typing.value = await page.evaluate(() => document.activeElement.value);
  await page.mouse.up();
  check('an input in focus keeps its selection under a drag, and types on there', typing.held && typing.at.join() === '2,7' && typing.value === 'heXorld', JSON.stringify(typing));
}
