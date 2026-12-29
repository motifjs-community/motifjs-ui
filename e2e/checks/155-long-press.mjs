/**
 * Real-browser checks of what a finger drags after a long press: a tile, a sortable item, a draggable, a document's
 * tab, a range of cells and an appointment. Each with the page idle, and with the timers of the long press late, as on
 * a busy or a slow phone, where the browser hands over the finger's move before a timer that is due. A finger that
 * moves at once still scrolls.
 */
export default async function ({ page, base, check, slow }) {
  const browser = page.context().browser();
  const locale = await page.evaluate(() => navigator.language);

  /** A page with touch, a finger driven through the protocol; `late`: a timer of 250 to 600 ms comes 2 s later. */
  const open = async (path, late) => {
    const context = await browser.newContext({ viewport: { width: 1100, height: 900 }, hasTouch: true, locale });
    const p = await context.newPage();
    // The scheduler's page takes over two seconds to open on a processor four times slower, more beside other checks.
    p.setDefaultTimeout(5000 * slow);
    if (late) {
      await p.addInitScript(() => {
        const own = window.setTimeout;
        window.setTimeout = (run, ms, ...rest) => own(run, ms >= 250 && ms <= 600 && window.late ? ms + 2000 : ms, ...rest);
      });
    }
    await p.goto(base + path, { waitUntil: 'load' });
    const cdp = await context.newCDPSession(p);
    if (slow > 1) await cdp.send('Emulation.setCPUThrottlingRate', { rate: slow });
    const touch = (type, at) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: at ? [at] : [] });
    /** The finger lands on `from`, stays `hold` ms, moves to `to` and lets go. */
    const stroke = async (from, to, hold, steps = 10) => {
      await p.evaluate(() => {
        window.late = true;
        window.taken = false;
        window.addEventListener('pointercancel', () => (window.taken = true), { capture: true, once: true });
      });
      await touch('touchStart', from);
      await p.waitForTimeout(hold);
      // In few steps a finger crosses at once to where what it pressed is drawn anew.
      for (let i = 1; i <= steps; i++) {
        await touch('touchMove', { x: from.x + ((to.x - from.x) * i) / steps, y: from.y + ((to.y - from.y) * i) / steps });
        await p.waitForTimeout(400 / steps);
      }
      await p.waitForTimeout(100);
      await touch('touchEnd');
      await p.evaluate(() => (window.late = false)).catch(() => {});
    };
    return { p, stroke, close: () => context.close() };
  };

  /** The middle of what shows of a part, once the page stands still. */
  const middle = async (loc) => {
    await loc.waitFor();
    await loc.evaluate((el) => el.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'instant' }));
    let last = null;
    for (;;) {
      const b = await loc.boundingBox();
      if (last && Math.abs(b.x - last.x) < 0.5 && Math.abs(b.y - last.y) < 0.5) return { x: b.x + b.width / 2, y: b.y + b.height / 2, width: b.width, height: b.height };
      last = b;
      await loc.page().waitForTimeout(80);
    }
  };

  const drags = [
    {
      name: 'a tile', path: 'tileview',
      from: (p) => p.locator('.tv-order .mx-tile-view__tile').first(),
      to: (p) => p.locator('.tv-order .mx-tile-view__tile').nth(3),
      state: (p) => p.locator('.tv-order-told').textContent(),
    },
    {
      name: 'a sortable item', path: 'sortable',
      from: (p) => p.locator('.mx-sortable').first().locator('.mx-sortable__item').first(),
      to: (p) => p.locator('.mx-sortable').first().locator('.mx-sortable__item').nth(2),
      state: (p) => p.locator('.mx-sortable').first().textContent(),
    },
    {
      name: 'a draggable', path: 'draggable',
      from: (p) => p.locator('.dg-free'),
      by: { x: 120, y: 60 },
      state: (p) => p.locator('.dg-free-told').textContent(),
    },
    {
      name: "a document's tab", path: 'tabdocs/drag',
      from: (p) => p.locator('section[aria-labelledby="between"] .mx-tabdocs').first().getByRole('tab').first(),
      to: (p) => p.locator('section[aria-labelledby="between"] .mx-tabdocs').nth(1).locator('.mx-tabdocs__panels').first(),
      state: (p) => p.locator('section[aria-labelledby="between"] .mx-tabdocs').first().locator('.mx-tabdocs__title').allTextContents().then(String),
    },
    {
      name: 'a range of cells', path: 'datagrid/drag-select',
      ready: (p) => p.getByRole('checkbox', { name: 'Long press on touch' }).first().click(),
      from: (p) => p.locator('.dg-cell-ranges .mx-data-grid__row').nth(1).locator('[role=gridcell]').nth(1),
      by: { x: 60, y: 80 },
      state: (p) => p.locator('.dg-cell-ranges-state').textContent(),
    },
    {
      name: 'an appointment', path: 'scheduler/editing',
      from: (p) => p.locator('.mx-scheduler__appointment').first(),
      by: { x: 0, y: 90 },
      steps: 3,
      state: (p) => p.locator('.mx-scheduler').first().locator('.mx-scheduler__appointment').evaluateAll((all) => all.map((a) => a.getAttribute('aria-label') ?? a.textContent).sort().join(' | ')),
    },
  ];

  for (const { name, path, from, to, by, ready, steps, state: read } of drags) {
    // A finger the page scrolls with sideways may even take the browser a page back.
    const state = (p) => read(p).catch(() => 'the page is gone');
    for (const late of [false, true]) {
      const { p, stroke, close } = await open(path, late);
      await ready?.(p);
      let at = await middle(from(p));
      const before = await state(p);
      if (!late) {
        await stroke(at, { x: at.x, y: at.y - 60 }, 30);
        await p.waitForTimeout(500);
        check(`${name}: a finger that moves at once drags nothing`, (await state(p)) === before, await state(p));
        at = await middle(from(p));
      }
      const target = to ? await to(p).boundingBox() : null;
      await stroke(at, target ? { x: target.x + target.width * 0.7, y: target.y + target.height * 0.7 } : { x: at.x + by.x, y: at.y + by.y }, 750, steps);
      let moved = false;
      for (let i = 0; i < 40 && !moved; i++) {
        await p.waitForTimeout(50);
        const now = await state(p);
        if (now === 'the page is gone') break;
        moved = now !== before;
      }
      check(`${name}: a long press drags it${late ? ', its timer late on a busy page too' : ''}`, moved, await state(p));
      check(`${name}: …and the page leaves the finger to it`, (await p.evaluate(() => window.taken).catch(() => true)) === false);
      await close();
    }
  }
}
