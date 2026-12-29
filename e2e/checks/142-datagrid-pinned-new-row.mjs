/** Real-browser checks of the datagrid's pinned new row: a row typed into it is in view once it is left, by the arrow, a click, a double click or focus going out; a double click comes to the row it was made on. */
import { framesDrawn } from '../frames.mjs';

export default async function pinnedNewRow({ page, base, check }) {
  await page.goto(base + 'datagrid/editing');
  await page.waitForTimeout(500);
  const grid = page.locator('.dg-new').first();
  await page.getByRole('checkbox', { name: 'Pinned new row' }).check();
  await grid.scrollIntoViewIfNeeded();
  await page.waitForTimeout(300);

  /** The row with `text`: whether all of it shows, between the header and the pinned row, or that and the top edge. */
  const seen = (text) =>
    grid.evaluate((el, text) => {
      const rows = [...el.querySelectorAll('.mx-data-grid__body > .mx-data-grid__row:not([hidden])')];
      const row = rows.find((r) => !r.dataset.pinned && r.textContent.includes(text))?.getBoundingClientRect();
      const pin = rows.find((r) => r.dataset.pinned);
      const head = el.querySelector('.mx-data-grid__head').getBoundingClientRect().bottom;
      const p = pin.getBoundingClientRect();
      const [from, to] = pin.dataset.pinned === 'top' ? [p.bottom, el.getBoundingClientRect().bottom] : [head, p.top];
      return { drawn: !!row, inView: !!row && row.top >= from - 1 && row.bottom <= to + 1 };
    }, text);
  const pinCell = (field) => grid.locator(`.mx-data-grid__row[data-pinned] [data-field="${field}"]`);
  /** Fills in the pinned row what a new order needs; the customer's cell stays in edit. */
  const type = async (text) => {
    await pinCell('amount').click();
    await page.keyboard.type('5');
    await page.keyboard.press('Enter');
    await pinCell('customer').click();
    await page.keyboard.type(text);
    await page.waitForTimeout(100);
  };
  const dataCell = (text) => grid.locator('.mx-data-grid__body > .mx-data-grid__row:not([data-pinned]):not([hidden])', { hasText: text }).locator('[data-field="customer"]');
  const at = () => page.evaluate(() => document.activeElement.closest('.mx-data-grid__row')?.textContent ?? '');
  const toEnd = async () => {
    await grid.locator('.mx-data-grid__viewport').evaluate((el) => (el.scrollTop = el.scrollHeight));
    await page.waitForTimeout(200);
    await framesDrawn(page);
  };

  for (const name of ['Fill A', 'Fill B', 'Fill C']) {
    await type(name);
    await page.keyboard.press('Enter');
    await page.keyboard.press('ArrowUp');
    await page.waitForTimeout(150);
  }
  await page.waitForTimeout(600);
  let s = await seen('Fill C');
  const overflows = await grid.locator('.mx-data-grid__viewport').evaluate((el) => el.scrollHeight - el.clientHeight);
  check('datagrid pinned new row: the rows no longer fit', overflows > 40, String(overflows));
  check('datagrid pinned new row: left with the arrow, the row typed is in view', s.inView, JSON.stringify(s));

  await toEnd();
  await type('By click');
  await dataCell('Fill B').click();
  await page.waitForTimeout(800);
  s = await seen('By click');
  check('datagrid pinned new row: left with a click on another row, it is in view', s.inView && (await at()).includes('Fill B'), JSON.stringify(s));

  await toEnd();
  await type('By double');
  const b = await dataCell('Fill C').boundingBox();
  await page.mouse.dblclick(b.x + 20, b.y + b.height / 2, { delay: 60 });
  const pressed = await at();
  await page.waitForTimeout(800);
  s = await seen('By double');
  const editing = await page.evaluate(() => document.activeElement.value ?? '');
  check('datagrid pinned new row: a double click opens the row it was made on, then the new row shows', s.inView && editing === 'Fill C', JSON.stringify({ ...s, pressed, editing }));
  await page.keyboard.press('Escape');

  await toEnd();
  await type('By leaving');
  await page.getByRole('checkbox', { name: 'Pinned new row' }).focus();
  await page.waitForTimeout(800);
  s = await seen('By leaving');
  check('datagrid pinned new row: focus out of the grid leaves it in view', s.inView, JSON.stringify(s));

  // From the first rows, a click there does not take the view to the end.
  await grid.locator('.mx-data-grid__viewport').evaluate((el) => (el.scrollTop = 0));
  await page.waitForTimeout(200);
  await framesDrawn(page);
  await type('Far away');
  await grid.locator('.mx-data-grid__body > .mx-data-grid__row[aria-rowindex="3"] [data-field="customer"]').click();
  await page.waitForTimeout(800);
  const top = await grid.locator('.mx-data-grid__viewport').evaluate((el) => el.scrollTop);
  check('datagrid pinned new row: a click on one of the first rows keeps the view there', top === 0, String(top));

  await page.getByRole('button', { name: 'top', exact: true }).click();
  await page.waitForTimeout(300);
  await type('At the top');
  await page.keyboard.press('Enter');
  await page.keyboard.press('ArrowDown');
  await page.waitForTimeout(700);
  s = await seen('At the top');
  check('datagrid pinned new row: at the top, the row typed is under the empty one', s.inView, JSON.stringify(s));
}
