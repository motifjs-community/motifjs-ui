/** Real-browser checks of the datagrid's infinite mode and virtual columns: parts loading as the list nears its end over a slow server without a count, the mark and Retry, the end found from a short part, Ctrl+End; 200 columns × 100,000 rows with only the columns in view drawn, sideways and down at a measured frame rate, before (every column drawn) and after, keyboard into a column without cells, axe. */
import { framesDrawn, framesText, missedAfter, screenFrame } from '../frames.mjs';

export default async function ({ page, base, check, speed, axeSource }) {
  await page.goto(base + 'datagrid/scrolling', { waitUntil: 'load' });
  const inf = '.dg-infinite';
  const vp = page.locator(`${inf} .mx-data-grid__viewport`);
  const count = () => page.locator(`${inf} .mx-data-grid__count`).textContent();
  const mark = () => page.evaluate((g) => {
    const m = document.querySelector(`${g} .mx-data-grid__load-more`);
    return m && getComputedStyle(m).display !== 'none' ? { state: m.dataset.state, text: m.textContent.trim() } : null;
  }, inf);
  const toEnd = () => vp.evaluate((el) => (el.scrollTop = el.scrollHeight));
  await page.locator(inf).scrollIntoViewIfNeeded();
  await page.waitForSelector(`${inf} .mx-data-grid__body > .mx-data-grid__row:not([hidden])`);
  await page.waitForFunction((g) => document.querySelector(`${g} .mx-data-grid__count`)?.textContent === '50 records loaded', inf);

  // Near the end the next part loads, with the mark over the last rows; the scroll bar grows with it.
  const before = await vp.evaluate((el) => el.scrollHeight);
  await toEnd();
  // The mark shows once the grid sees the end near (a frame or two, longer on a busy machine) and stays while the
  // part comes (600 ms here): waited for, not read after a fixed time.
  await page.waitForFunction((g) => document.querySelector(`${g} .mx-data-grid__load-more`)?.dataset.state === 'loading', inf, { timeout: 3000 }).catch(() => {});
  const loading = await mark();
  await page.waitForFunction((g) => document.querySelector(`${g} .mx-data-grid__count`)?.textContent === '100 records loaded', inf);
  const after = await vp.evaluate((el) => el.scrollHeight);
  check(
    'datagrid infinite: scrolling to the end loads the next part, with "Loading more rows…" while it comes, and the scroll bar grows',
    loading?.state === 'loading' && loading.text === 'Loading more rows…' && after > before + 40 * 36 && (await mark()) === null,
    `${JSON.stringify(loading)}, ${before} → ${after} px`,
  );

  // A part that fails offers Retry; scrolling does not ask for it again, Retry does.
  await page.getByRole('checkbox', { name: 'The next page fails' }).click();
  await toEnd();
  await page.waitForFunction((g) => document.querySelector(`${g} .mx-data-grid__load-more`)?.dataset.state === 'failed', inf);
  const failed = await mark();
  const loads = await page.locator('.dg-infinite-state').textContent();
  await toEnd();
  await page.waitForTimeout(800);
  const still = await page.locator('.dg-infinite-state').textContent();
  await page.getByRole('checkbox', { name: 'The next page fails' }).click();
  await page.locator(`${inf} .mx-data-grid__load-more`).getByRole('button', { name: 'Retry' }).click();
  await page.waitForFunction((g) => document.querySelector(`${g} .mx-data-grid__count`)?.textContent === '150 records loaded', inf);
  check(
    'datagrid infinite: a failed part shows Retry, is not asked for again by scrolling, and loads on Retry',
    failed?.state === 'failed' && failed.text.startsWith('Could not load more rows.') && loads === still && (await mark()) === null,
    `${JSON.stringify(failed)}, ${loads} | ${still}`,
  );

  // Ctrl+End: the last row shown, and the next part.
  await page.locator(`${inf} .mx-data-grid__body [data-field="customer"]`).first().click();
  await page.keyboard.press('Control+End');
  await page.waitForFunction((g) => document.querySelector(`${g} .mx-data-grid__count`)?.textContent === '200 records loaded', inf);
  const focused = await page.evaluate(() => document.activeElement?.closest('.mx-data-grid__row')?.querySelector('[data-field="id"]')?.textContent);
  check('datagrid infinite: Ctrl+End goes to the last row shown and loads the next part', focused === '150', `focused row ${focused}, ${await count()}`);

  // On to the end: the server cannot count, the short last part ends the rows.
  for (let i = 0; i < 30 && (await count()) !== '1,030 records'; i++) {
    const was = await count();
    await toEnd();
    await page.waitForFunction(([g, c]) => document.querySelector(`${g} .mx-data-grid__count`)?.textContent !== c, [inf, was], { timeout: 4000 }).catch(() => {});
  }
  const end = await page.locator('.dg-infinite-state').textContent();
  await toEnd();
  await page.waitForTimeout(800);
  const endAgain = await page.locator('.dg-infinite-state').textContent();
  const rowcount = await vp.getAttribute('aria-rowcount');
  const domRows = await vp.evaluate((el) => el.querySelectorAll('.mx-data-grid__body > .mx-data-grid__row').length);
  check(
    'datagrid infinite: the end is reached from a short part; nothing more is asked for, aria-rowcount is known, the rows stay pooled',
    (await count()) === '1,030 records' && end.includes('every row is here') && end === endAgain && rowcount === '1032' && domRows < 40,
    `${await count()}, ${end} | ${endAgain}, aria-rowcount ${rowcount}, ${domRows} row elements`,
  );

  // A sort starts again from the first part, at the top.
  await page.locator(`${inf} .mx-data-grid__row--header [data-field="customer"] .mx-data-grid__title`).click();
  await page.waitForFunction((g) => document.querySelector(`${g} .mx-data-grid__count`)?.textContent === '50 records loaded', inf);
  check('datagrid infinite: sorting starts again from the first part', (await vp.evaluate((el) => el.scrollTop)) === 0, await count());

  // The grouped example in memory: parts of group rows and rows; the second city shows once its part does.
  const groups = '.dg-infinite-groups';
  await page.locator(groups).scrollIntoViewIfNeeded();
  await page.waitForSelector(`${groups} .mx-data-grid__body > .mx-data-grid__group-row:not([hidden])`);
  const groupVp = page.locator(`${groups} .mx-data-grid__viewport`);
  const height0 = await groupVp.evaluate((el) => el.scrollHeight);
  await groupVp.evaluate((el) => (el.scrollTop = el.scrollHeight));
  await page.waitForTimeout(200);
  await framesDrawn(page);
  const height1 = await groupVp.evaluate((el) => el.scrollHeight);
  check('datagrid infinite: grouped rows in memory show part by part', height1 > height0 && height0 < 110 * 40, `${height0} → ${height1} px`);

  await page.addScriptTag({ content: axeSource });
  const axe = await page.evaluate(async () => (await window.axe.run(document.querySelector('section[aria-labelledby="infinite"]'))).violations.map((v) => `${v.id}: ${v.nodes.length}`));
  check('datagrid infinite: axe clean', axe.length === 0, axe.join('; '));

  // Virtual columns: 200 sensors × 100,000 rows.
  const cols = '.dg-columns';
  const cvp = page.locator(`${cols} .mx-data-grid__viewport`);
  await page.locator(cols).scrollIntoViewIfNeeded();
  await page.waitForSelector(`${cols} .mx-data-grid__body > .mx-data-grid__row:not([hidden])`);
  const cells = () => page.evaluate((g) => document.querySelectorAll(`${g} .mx-data-grid__cell, ${g} .mx-data-grid__header-cell, ${g} .mx-data-grid__filter-cell`).length, cols);
  const frameMs = await screenFrame(page);
  /** Scrolls sideways (or down) for 2 s, a step a frame: the frames, the missed ones and the most cells seen. */
  const scroll = (dir) =>
    page.evaluate(
      ([g, d, longMs]) =>
        new Promise((done) => {
          const el = document.querySelector(`${g} .mx-data-grid__viewport`);
          const count = () => el.querySelectorAll('.mx-data-grid__cell, .mx-data-grid__header-cell, .mx-data-grid__filter-cell').length;
          const times = [];
          let most = 0;
          let last = 0;
          let start = 0;
          let forward = true;
          const prop = d === 'side' ? 'scrollLeft' : 'scrollTop';
          const max = d === 'side' ? el.scrollWidth - el.clientWidth : 200_000;
          const step = (now) => {
            if (!start) start = now;
            else times.push(now - last);
            last = now;
            most = Math.max(most, count());
            if (el[prop] >= max - 1) forward = false;
            if (el[prop] <= 0) forward = true;
            el[prop] += forward ? 160 : -160;
            if (now - start < 2000) requestAnimationFrame(step);
            else {
              el[prop] = 0;
              done({ frames: times.length, long: times.filter((t) => t > longMs).length, avg: times.reduce((a, b) => a + b, 0) / times.length, most });
            }
          };
          requestAnimationFrame(step);
        }),
      [cols, dir, missedAfter(frameMs)],
    );
  const virtualCells = await cells();
  const virtualSide = await scroll('side');
  const virtualDown = await scroll('down');
  await page.getByRole('checkbox', { name: 'Virtual columns' }).click();
  await page.waitForTimeout(400);
  const standardCells = await cells();
  const standardSide = await scroll('side');
  const standardDown = await scroll('down');
  await page.getByRole('checkbox', { name: 'Virtual columns' }).click();
  await page.waitForTimeout(400);
  const report = `before (every column): ${standardCells} cells, sideways ${framesText(standardSide, frameMs)} (up to ${standardSide.most} cells), down ${framesText(standardDown, frameMs)} | after (virtual): ${virtualCells} cells, sideways ${framesText(virtualSide, frameMs)} (up to ${virtualSide.most} cells), down ${framesText(virtualDown, frameMs)}`;
  console.log(`MEASURE ${report}`);
  check(
    'datagrid virtual columns: the DOM cell count stays small while scrolling sideways, a tenth of every column drawn',
    virtualCells * 5 < standardCells && virtualSide.most * 5 < standardCells && virtualSide.most < 700,
    report,
  );
  speed(
    'datagrid virtual columns: scrolling sideways and down keeps the frame rate',
    virtualSide.long <= virtualSide.frames * 0.1 && virtualDown.long <= virtualDown.frames * 0.1,
    `sideways ${framesText(virtualSide, frameMs)}, down ${framesText(virtualDown, frameMs)}`,
  );

  /**
   * Scrolls sideways to `left` and waits for the columns there: once drawing them took over 300 ms, on a busy machine, the
   * grid draws the next ones only 300 ms after the scroll stops (`renderAsync`). Whether they came.
   */
  const sideways = async (left) => {
    await cvp.evaluate((el, x) => (el.scrollLeft = x), left);
    const came = await page
      .waitForFunction(
        ([g, x]) => {
          const el = document.querySelector(`${g} .mx-data-grid__viewport`);
          const { left, width } = el.getBoundingClientRect();
          const at = [...el.querySelectorAll('.mx-data-grid__row--header:not(.mx-data-grid__row--band) > [data-field]')].find((h) => {
            const r = h.getBoundingClientRect();
            return r.left <= left + width / 2 && r.right > left + width / 2;
          });
          return Math.abs(el.scrollLeft - x) < 1 && !!at && !!el.querySelector(`.mx-data-grid__body > .mx-data-grid__row:not([hidden]) [data-field="${at.dataset.field}"]`);
        },
        [cols, left],
        { timeout: 5000 },
      )
      .then(() => true, () => false);
    await framesDrawn(page);
    return came;
  };

  // The cells drawn sit under their headers, the band over its columns drawn.
  await sideways(6000);
  const lined = await page.evaluate((g) => {
    const rect = (el) => el.getBoundingClientRect();
    const heads = [...document.querySelectorAll(`${g} .mx-data-grid__row--header:not(.mx-data-grid__row--band) > [data-field]`)];
    const row = document.querySelector(`${g} .mx-data-grid__body > .mx-data-grid__row:not([hidden])`);
    const bad = heads.filter((h) => {
      const c = row.querySelector(`[data-field="${h.dataset.field}"]`);
      return !c || Math.abs(rect(c).left - rect(h).left) > 1 || Math.abs(rect(c).width - rect(h).width) > 1;
    });
    const band = [...document.querySelectorAll(`${g} .mx-data-grid__band`)];
    return { heads: heads.length, bad: bad.map((h) => h.dataset.field), bands: band.length, index: row.querySelector('[data-field="s70"]')?.getAttribute('aria-colindex') ?? null };
  }, cols);
  check('datagrid virtual columns: each drawn cell sits under its header, aria-colindex stays the column\'s own', lined.bad.length === 0 && lined.heads < 30 && lined.bands >= 1 && lined.index === '72', JSON.stringify(lined));

  // Tab in the filter row goes to the next column's editor, though the rows were scrolled far from it meanwhile; the
  // editors are those of the columns that went out of view, handed on.
  await sideways(0);
  await page.locator(`${cols} .mx-data-grid__row--filter [data-field="s3"] input`).click();
  const far = await sideways(9000);
  const editors = await page.locator(`${cols} .mx-data-grid__row--filter input`).count();
  await page.keyboard.press('Tab');
  await framesDrawn(page);
  const tabbed = await page.evaluate((g) => {
    const r = document.activeElement.getBoundingClientRect();
    const v = document.querySelector(`${g} .mx-data-grid__viewport`).getBoundingClientRect();
    return { field: document.activeElement.closest('[data-field]')?.dataset.field, tag: document.activeElement.tagName, inView: r.left >= v.left && r.right <= v.right };
  }, cols);
  check(
    'datagrid virtual columns: Tab in the filter row goes to the next column, out of view, and shows it; one editor a column drawn',
    far && tabbed.field === 's4' && tabbed.tag === 'INPUT' && tabbed.inView && editors < 30,
    `${JSON.stringify(tabbed)}, ${editors} editors${far ? '' : ', the columns scrolled to never came'}`,
  );

  // The keyboard reaches the last column: it gets its cells and scrolls into view.
  await sideways(0);
  await page.locator(`${cols} .mx-data-grid__body [data-field="s1"]`).first().click();
  await page.keyboard.press('End');
  await page.waitForTimeout(150);
  const atEnd = await page.evaluate((g) => {
    const a = document.activeElement;
    const vpEl = document.querySelector(`${g} .mx-data-grid__viewport`);
    const r = a.getBoundingClientRect();
    const v = vpEl.getBoundingClientRect();
    return { field: a.dataset.field, inView: r.left >= v.left - 1 && r.right <= v.right + 1, left: vpEl.scrollLeft };
  }, cols);
  // The last column is pinned; Left goes on into the scrolling ones at the far end.
  await page.keyboard.press('ArrowLeft');
  await page.keyboard.press('ArrowLeft');
  await page.waitForTimeout(150);
  const back = await page.evaluate((g) => {
    const a = document.activeElement;
    const vpEl = document.querySelector(`${g} .mx-data-grid__viewport`);
    const r = a.getBoundingClientRect();
    const v = vpEl.getBoundingClientRect();
    return { field: a.dataset.field, inView: r.left >= v.left + 89 && r.right <= v.right - 99, left: vpEl.scrollLeft };
  }, cols);
  check(
    'datagrid virtual columns: End and the arrow keys reach columns without cells and scroll them into view',
    atEnd.field === 'total' && atEnd.inView && back.field === 's198' && back.inView && back.left > 10_000,
    `${JSON.stringify(atEnd)}, then ${JSON.stringify(back)}`,
  );

  const axe2 = await page.evaluate(async () => (await window.axe.run(document.querySelector('section[aria-labelledby="virtual-columns"]'))).violations.map((v) => `${v.id}: ${v.nodes.length}`));
  check('datagrid virtual columns: axe clean', axe2.length === 0, axe2.join('; '));

  // Out, back to the start and out again on a page just opened, while the rows have made few cells: a column that comes
  // back keeps its cell, also when the columns after it need one more than are free. The last stop shows a part of a
  // column on both sides, the most columns at once (90 px each, 190 px pinned).
  await page.goto(base + 'datagrid/scrolling', { waitUntil: 'load' });
  await page.locator(cols).scrollIntoViewIfNeeded();
  await page.waitForSelector(`${cols} .mx-data-grid__body > .mx-data-grid__row:not([hidden])`);
  const room = (await cvp.evaluate((el) => el.clientWidth)) - 190;
  const stops = [];
  for (const left of [450, 0, Math.round(810 - (room % 90) / 2)]) {
    const came = await sideways(left);
    stops.push(
      await page.evaluate(
        ([g, left, came]) => {
          const at = (row) => [...row.querySelectorAll(':scope > [data-field]')].map((c) => `${c.dataset.field}:${c.getAttribute('aria-colindex')}`);
          const heads = at(document.querySelector(`${g} .mx-data-grid__row--header:not(.mx-data-grid__row--band)`));
          const without = (row) => heads.filter((h) => !at(row).includes(h));
          const rows = [...document.querySelectorAll(`${g} .mx-data-grid__body > .mx-data-grid__row:not([hidden])`)];
          return { left, came, heads: heads.length, rows: rows.length, rowsLack: [...new Set(rows.flatMap(without))], filterLacks: without(document.querySelector(`${g} .mx-data-grid__row--filter`)) };
        },
        [cols, left, came],
      ),
    );
  }
  check(
    'datagrid virtual columns: after scrolling out, back and out again every column with a header has its cell in each row and in the filter row',
    stops.every((s) => s.came && s.heads > 5 && s.rows > 5 && !s.rowsLack.length && !s.filterLacks.length),
    JSON.stringify(stops),
  );
}
