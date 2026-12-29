/**
 * Real-browser checks of a DataGrid column that wraps its text (10,000 notes): rows as tall as their notes and none over
 * another, the first row in view steady while rows are measured and when the grid narrows, scrolling up without jumps,
 * Ctrl+End, Page Down, the switch back to rows of one height, an edit that shortens a row and one that makes it longer
 * with the rows after it moved in the same frame, and axe.
 */
import { framesDrawn } from '../frames.mjs';

export default async function ({ page, base, check, axeSource }) {
  // A bounded wait on a state in the page; the check after it reads whatever state was reached.
  const settle = (fn, arg) => page.waitForFunction(fn, arg, { timeout: 5000 }).catch(() => {});
  await page.goto(base + 'datagrid/scrolling', { waitUntil: 'load' });
  const example = page.locator('section[aria-labelledby="wrap"] .docs-example');
  const grid = example.locator('.mx-data-grid');
  const vp = grid.locator('.mx-data-grid__viewport');
  await grid.locator('.mx-data-grid__body > .mx-data-grid__row').first().waitFor();
  await example.scrollIntoViewIfNeeded();
  await page.waitForTimeout(400);

  // The data rows drawn, top to bottom, from the top of the rows in view: their number, top, bottom and height.
  const rows = () =>
    grid.evaluate((el) => {
      const view = el.querySelector('.mx-data-grid__viewport').getBoundingClientRect();
      const head = el.querySelector('.mx-data-grid__head').getBoundingClientRect().height;
      const list = [...el.querySelectorAll('.mx-data-grid__body > .mx-data-grid__row')]
        .filter((r) => r.getClientRects().length)
        .map((r) => {
          const b = r.getBoundingClientRect();
          return { id: r.querySelector('[data-field="id"]')?.textContent, n: Number(r.getAttribute('aria-rowindex')), top: b.top - view.top - head, bottom: b.bottom - view.top - head, h: Math.round(b.height) };
        })
        .sort((a, b) => a.n - b.n);
      return { list, view: view.height - head, base: list.length ? Math.min(...list.map((r) => r.h)) : 0 };
    });
  // Rows next to each other in the list that do not meet: one over another, or a gap.
  const apart = (list) => list.filter((r, k) => k > 0 && r.n === list[k - 1].n + 1 && Math.abs(r.top - list[k - 1].bottom) > 1).map((r) => r.id);
  const firstIn = (list) => list.find((r) => r.top >= -1);

  let r = await rows();
  check('wrapped notes: rows grow with their notes, and none is over another', r.list.some((x) => x.h > r.base + 20) && apart(r.list).length === 0, JSON.stringify(r.list.map((x) => x.h)));

  // A jump to the middle: the rows there are measured before they show, and the first row in view stays put.
  await vp.evaluate((el) => (el.scrollTop = el.scrollHeight * 0.4));
  await page.waitForTimeout(300);
  const middle = await rows();
  await page.waitForTimeout(500);
  const later = await rows();
  check(
    'wrapped notes: after a jump to the middle no row is over another, and the first row in view stays where it is',
    apart(middle.list).length === 0 && firstIn(middle.list)?.id === firstIn(later.list)?.id && Math.abs(firstIn(middle.list).top - firstIn(later.list).top) <= 1,
    JSON.stringify({ apart: apart(middle.list), first: [firstIn(middle.list), firstIn(later.list)] }),
  );

  // Up a step at a time: rows come in from the top and are measured, and what was on the screen moves by the step only.
  const moved = [];
  for (let k = 0; k < 6; k++) {
    const before = (await rows()).list.find((x) => x.top > 80 && x.top < 260);
    await vp.evaluate((el) => (el.scrollTop -= 150));
    await page.waitForTimeout(120);
    await framesDrawn(page);
    const after = (await rows()).list.find((x) => x.id === before?.id);
    if (before && after) moved.push(Math.round(after.top - before.top));
  }
  check('wrapped notes: scrolling up moves the rows by the scroll only', moved.length === 6 && moved.every((d) => Math.abs(d - 150) <= 1), moved.join(', '));

  // Ctrl+End: the last row, measured once it is drawn, whole at the bottom.
  await grid.locator('.mx-data-grid__body [data-field="subject"]').first().click();
  await page.keyboard.press('Control+End');
  await settle((el) => el.querySelector('.mx-data-grid__body > .mx-data-grid__row[data-active] [data-field="id"]')?.textContent === '10,000', await grid.elementHandle());
  await page.waitForTimeout(400);
  r = await rows();
  const last = r.list.find((x) => x.id === '10,000');
  check('wrapped notes: Ctrl+End shows the last row whole', !!last && last.top >= -1 && last.bottom <= r.view + 1, JSON.stringify({ last, view: r.view }));

  // Page Down from the first row: the active row is the last one the screen shows whole.
  await page.keyboard.press('Control+Home');
  await page.waitForTimeout(300);
  await page.keyboard.press('PageDown');
  await page.waitForTimeout(300);
  r = await rows();
  const active = await grid.evaluate((el) => el.querySelector('.mx-data-grid__body > .mx-data-grid__row[data-active] [data-field="id"]')?.textContent);
  const at = r.list.find((x) => x.id === active);
  const next = r.list.find((x) => at && x.n === at.n + 1);
  check('wrapped notes: Page Down moves to the last row the screen shows whole', !!at && at.id !== '1' && at.bottom <= r.view + 1 && (!next || next.bottom > r.view - 1), JSON.stringify({ at, next, view: r.view }));

  // Narrower: the notes take more lines, the rows on the screen are measured again, the first row in view stays.
  await vp.evaluate((el) => (el.scrollTop = 3000));
  await page.waitForTimeout(300);
  const wide = await rows();
  await grid.evaluate((el) => (el.style.width = '480px'));
  await page.waitForTimeout(500);
  const narrow = await rows();
  // The same rows, each as tall as before or taller, some taller.
  const grown = wide.list.map((x) => [x.h, narrow.list.find((y) => y.id === x.id)?.h ?? 0]).filter(([, h]) => h > 0);
  check(
    'wrapped notes: a narrower grid measures its rows again and keeps the first row in view',
    grown.some(([a, b]) => b > a) && grown.every(([a, b]) => b >= a) && apart(narrow.list).length === 0 && firstIn(wide.list)?.id === firstIn(narrow.list)?.id && Math.abs(firstIn(wide.list).top - firstIn(narrow.list).top) <= 1,
    JSON.stringify({ grown, first: [firstIn(wide.list), firstIn(narrow.list)] }),
  );
  await grid.evaluate((el) => (el.style.width = ''));
  await page.waitForTimeout(300);

  // The switch: rows of one height again, the first row in view where it was; and back.
  const on = await rows();
  await example.getByRole('checkbox', { name: 'Wrap the notes' }).click();
  await page.waitForTimeout(400);
  const off = await rows();
  check(
    'wrapped notes: turned off, every row is one height and the first row in view stays',
    off.list.every((x) => x.h === off.base) && firstIn(on.list)?.id === firstIn(off.list)?.id,
    JSON.stringify({ heights: [...new Set(off.list.map((x) => x.h))], first: [firstIn(on.list)?.id, firstIn(off.list)?.id] }),
  );
  await example.getByRole('checkbox', { name: 'Wrap the notes' }).click();
  await page.waitForTimeout(400);

  // A row whose note is edited is measured before the screen is drawn, and the rows after it move in the same frame.
  // Every frame shown for 600 ms after Enter: how far what is drawn of row `id` lies over the next row (`most`, past the
  // height that row was placed for it is not drawn) or leaves room above it (`least` below 0), in how many frames it
  // was not drawn whole, and how much taller it came out.
  const editNote = async (id, text) => {
    const note = grid.locator('.mx-data-grid__body > .mx-data-grid__row', { has: page.locator(`[data-field="id"]:text-is("${id}")`) }).locator('[data-field="note"]');
    await note.dblclick();
    await page.keyboard.press('Control+A');
    await page.keyboard.type(text);
    await grid.evaluate((el, at) => {
      window.__wrapOver = null;
      const rowOf = () => [...el.querySelectorAll('.mx-data-grid__body > .mx-data-grid__row')].find((x) => x.getClientRects().length && x.querySelector('[data-field="id"]')?.textContent === at);
      const was = rowOf().getBoundingClientRect().height;
      const over = [];
      let clipped = 0;
      const start = performance.now();
      // 600 ms, and on a slow machine until six frames were seen.
      const watching = (seen, ms) => ms < 600 || (seen < 6 && ms < 4000);
      const look = () => {
        const row = rowOf();
        const next = row && el.querySelector(`.mx-data-grid__body > .mx-data-grid__row[aria-rowindex="${Number(row.getAttribute('aria-rowindex')) + 1}"]`);
        if (row && next) {
          const rect = row.getBoundingClientRect();
          const room = /100% - ([\d.]+)px/.exec(row.style.clipPath);
          const drawn = room ? Math.min(rect.height, Number(room[1])) : rect.height;
          if (drawn < rect.height - 1) clipped++;
          over.push(Math.round(rect.top + drawn - next.getBoundingClientRect().top));
        }
        if (watching(over.length, performance.now() - start)) requestAnimationFrame(() => setTimeout(look, 0));
        else window.__wrapOver = { frames: over.length, most: Math.max(...over), least: Math.min(...over), clipped, grew: Math.round(rowOf().getBoundingClientRect().height - was) };
      };
      requestAnimationFrame(() => setTimeout(look, 0));
    }, id);
    await page.keyboard.press('Enter');
    return (await page.waitForFunction(() => window.__wrapOver, null, { timeout: 5000 })).jsonValue();
  };

  // An edit that leaves one short line: its row is one height, the rows after it move up in the same frame.
  await vp.evaluate((el) => (el.scrollTop = 0));
  await page.waitForTimeout(300);
  r = await rows();
  const tall = r.list.filter((x) => x.top >= 0 && x.bottom <= r.view).sort((a, b) => b.h - a.h)[0];
  const shrunk = await editNote(tall.id, 'Short.');
  r = await rows();
  const edited = r.list.find((x) => x.id === tall.id);
  check('wrapped notes: a note edited to one line makes its row one height, the rows after it follow', !!edited && edited.h === r.base && apart(r.list).length === 0, JSON.stringify({ tall, edited }));
  check('wrapped notes: the rows after a note edited shorter move up in the same frame, leaving no room', shrunk.grew < -40 && shrunk.frames > 5 && shrunk.most <= 1 && shrunk.least >= -1, JSON.stringify(shrunk));

  // The same note made long again: the row grows, the rows after it move down in the same frame.
  const grow = await editNote(tall.id, 'A note that goes on and on, long enough to take several lines in its column. '.repeat(4).trim());
  check('wrapped notes: the rows after a note edited longer move down in the same frame, never lain over', grow.grew > 40 && grow.frames > 5 && grow.most <= 1 && grow.least >= -1 && grow.clipped === 0, JSON.stringify(grow));

  await page.addScriptTag({ content: axeSource });
  const violations = await page.evaluate(async () => (await window.axe.run(document.querySelector('section[aria-labelledby="wrap"]'))).violations.map((v) => v.id));
  check('wrapped notes: axe finds nothing', violations.length === 0, violations.join(', '));
}
