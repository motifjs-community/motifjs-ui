/**
 * Real-browser checks of scrolling a DataGrid with the mouse (`settings.mouseScroll`): a drag takes the rows along both
 * ways with a hand for the pointer, a flick glides on, a click is still a click, Shift+drag selects, the middle button
 * drags too, and axe is clean. A drag that selects rows scrolls sideways near the edge, and a double-click on a cell
 * selects a word.
 */

export default async function ({ page, base, check, axeSource }) {
  await page.goto(base + 'datagrid/drag-select', { waitUntil: 'load' });
  const grid = page.locator('.dg-mouse-scroll');
  await grid.locator('.mx-data-grid__body .mx-data-grid__row').first().waitFor();
  await grid.scrollIntoViewIfNeeded();
  await page.waitForTimeout(400);
  const vp = grid.locator('.mx-data-grid__viewport');
  const at = () => vp.evaluate((v) => [Math.round(v.scrollTop), Math.round(v.scrollLeft)]);
  const r = await vp.boundingBox();
  const x = r.x + 300;
  const y = r.y + 200;

  const cursor = await page.evaluate(([px, py]) => getComputedStyle(document.elementFromPoint(px, py)).cursor, [x, y]);
  check('the pointer is a hand over the rows', cursor === 'grab', cursor);

  // A slow drag up and to the left: the rows follow it, nothing is selected.
  await page.mouse.move(x, y);
  await page.mouse.down();
  for (let i = 1; i <= 20; i++) {
    await page.mouse.move(x - i * 10, y - i * 8);
    await page.waitForTimeout(30);
  }
  const dragging = await grid.evaluate((g) => g.hasAttribute('data-mouse-scrolling') && getComputedStyle(g.querySelector('.mx-data-grid__viewport')).cursor);
  await page.waitForTimeout(150);
  await page.mouse.up();
  await page.waitForTimeout(400);
  const slow = await at();
  check('a drag takes the rows along both ways, with a closed hand', dragging === 'grabbing' && slow[0] === 160 && slow[1] === 200, `${dragging} ${slow}`);
  check('…and selects nothing', (await grid.locator('.mx-data-grid__row[data-selected]').count()) === 0);

  // A flick: the rows glide on after the mouse is let go. The moves are stamped 8 ms apart, as a hand makes them, and
  // sent without waiting for the page: page.mouse waits for each move to be handled, so on a slow machine the moves it
  // stamps are far apart, and what the page gets is a slow drag that rightly does not glide.
  const flicked = await at();
  await page.mouse.move(x, y + 50);
  await page.mouse.down();
  const cdp = await page.context().newCDPSession(page);
  const t0 = Date.now() / 1000;
  const flick = [];
  for (let i = 1; i <= 6; i++) {
    flick.push(cdp.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y: y + 50 - i * 30, button: 'left', buttons: 1, timestamp: t0 + i * 0.008 }));
  }
  flick.push(cdp.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y: y + 50 - 180, button: 'left', buttons: 0, clickCount: 1, timestamp: t0 + 0.056 }));
  await Promise.all(flick);
  await cdp.detach();
  const released = await at();
  await page.waitForTimeout(1500);
  const glided = await at();
  // Let go, the rows stood 180 px on, as far as the pointer went: read after it, they may be gliding already.
  check('a flick glides on', glided[0] > flicked[0] + 180 + 50, `${flicked} → ${released} → ${glided}`);

  // A click is still a click.
  await page.mouse.click(x, y);
  await page.waitForTimeout(200);
  const active = await grid.evaluate((g) => document.activeElement?.closest('.mx-data-grid') === g);
  check('a click still takes the cell', active);

  // The line under a row is its cells': a press on it takes the cell above it, and the grid keeps the focus.
  const line = await grid.evaluate((g) => {
    const v = g.querySelector('.mx-data-grid__viewport').getBoundingClientRect();
    const row = [...g.querySelectorAll('.mx-data-grid__body .mx-data-grid__row')].find((r) => {
      const b = r.getBoundingClientRect();
      return b.top > v.top + 60 && b.bottom < v.bottom - 30;
    });
    // The whole pixel inside the line: the next row starts where this one ends.
    const width = parseFloat(getComputedStyle(row).borderBlockEndWidth);
    return { y: Math.ceil(row.getBoundingClientRect().bottom - width), width, index: row.getAttribute('aria-rowindex') };
  });
  await page.mouse.click(x, line.y);
  await page.waitForTimeout(200);
  const onLine = await grid.evaluate((g) => {
    const a = document.activeElement;
    return a?.closest('.mx-data-grid') === g ? `${a.closest('.mx-data-grid__row')?.getAttribute('aria-rowindex')} ${a.className}` : String(a?.className);
  });
  check('a press on the line under a row takes the cell above it', line.width >= 1 && onLine.startsWith(`${line.index} `) && onLine.includes('mx-data-grid__cell'), `row ${line.index}, line ${line.width}px: ${onLine}`);

  // Shift+drag selects.
  const before = await at();
  await page.keyboard.down('Shift');
  await page.mouse.move(x, y - 100);
  await page.mouse.down();
  for (let i = 1; i <= 4; i++) {
    await page.mouse.move(x, y - 100 + i * 20);
    await page.waitForTimeout(30);
  }
  await page.mouse.up();
  await page.keyboard.up('Shift');
  await page.waitForTimeout(300);
  const selected = await grid.locator('.mx-data-grid__row[data-selected]').count();
  check('Shift+drag selects rows instead', selected >= 3 && (await at())[0] === before[0], `${selected}`);

  // The middle button.
  const mid0 = await at();
  await page.mouse.move(x, y);
  await page.mouse.down({ button: 'middle' });
  for (let i = 1; i <= 10; i++) {
    await page.mouse.move(x, y - i * 10);
    await page.waitForTimeout(30);
  }
  await page.waitForTimeout(150);
  await page.mouse.up({ button: 'middle' });
  await page.waitForTimeout(300);
  const mid = await at();
  check('the middle button drags the rows too', mid[0] === mid0[0] + 100, `${mid0} → ${mid}`);

  await page.addScriptTag({ content: axeSource });
  const v = await page.evaluate(async () => (await window.axe.run(document.querySelector('section[aria-labelledby="mouse-scroll"]'))).violations.map((x) => x.id));
  check('axe clean on the mouse scroll example', v.length === 0, v.join(', '));

  // A drag that selects rows (`mouseScroll` off) scrolls sideways past the end edge.
  const rows = page.locator('.dg-drag-rows');
  await rows.scrollIntoViewIfNeeded();
  await page.waitForTimeout(300);
  const rvp = rows.locator('.mx-data-grid__viewport');
  const rr = await rvp.boundingBox();
  await page.mouse.move(rr.x + 200, rr.y + 120);
  await page.mouse.down();
  await page.mouse.move(rr.x + 210, rr.y + 120);
  await page.mouse.move(rr.x + rr.width + 40, rr.y + 120);
  await page.waitForTimeout(600);
  await page.mouse.up();
  await page.waitForTimeout(200);
  const sideways = await rvp.evaluate((v) => Math.round(v.scrollLeft));
  check('a drag that selects rows scrolls sideways past the edge', sideways > 100 && (await rows.locator('.mx-data-grid__row[data-selected]').count()) === 1, `${sideways}`);

  // The text is the browser's in a grid that selects rows by dragging: a double-click on a cell's text selects a word.
  await rvp.evaluate((v) => v.scrollTo({ top: 0, left: 0, behavior: 'instant' }));
  await page.waitForTimeout(300);
  const named = await rows.locator('.mx-data-grid__body .mx-data-grid__row[aria-rowindex="5"]:not([hidden]) [data-field="customer"]').boundingBox();
  await page.mouse.dblclick(named.x + 12, named.y + named.height / 2);
  await page.waitForTimeout(200);
  const word = await page.evaluate(() => String(window.getSelection()).trim());
  check('a double-click selects a word in a grid that selects rows by dragging', word.length > 0 && !/\s/.test(word), JSON.stringify(word));
  await page.evaluate(() => window.getSelection().removeAllRanges());
}
