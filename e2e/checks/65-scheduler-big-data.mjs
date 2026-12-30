/**
 * Real-browser checks of the Scheduler's big data page: 1,000 resources × 10,000 appointments in a
 * timeline week and 200 groups in a week. Only what is in view is built; the first show, the frame
 * rate while scrolling both ways and while dragging, and the elements built are measured against
 * limits; the keys reach the last row; axe.
 */
import { framesDrawn } from '../frames.mjs';
import { useTheme } from '../theme.mjs';

export default async function ({ page, base, check, speed, axeSource }) {
  // A Sunday: a week counted from Monday and one counted from Sunday (the locale's) share only that day.
  await page.clock.install({ time: new Date(2026, 10, 1, 10, 0) });
  await page.clock.resume();
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(base + 'scheduler/big-data', { waitUntil: 'load' });
  const section = (id) => page.locator(`section[aria-labelledby="${id}"]`);
  const numbers = {};

  // The first show: from the view's button to the frame after its first appointments are on the page.
  const show = (scheduler, text) =>
    scheduler.locator('.mx-scheduler__view-button', { hasText: text }).first().evaluate(async (el) => {
      const start = performance.now();
      el.click();
      await new Promise((done) => {
        const look = () => {
          if (el.closest('.mx-scheduler').querySelector('.mx-scheduler__scroll .mx-scheduler__appointment')) requestAnimationFrame(() => requestAnimationFrame(done));
          else requestAnimationFrame(look);
        };
        look();
      });
      return Math.round(performance.now() - start);
    });
  // Frames while it scrolls a step a frame: the frame rate and the slowest frame.
  const scrolling = (scroller, dx, dy, steps) =>
    scroller.evaluate(
      (el, [dx, dy, steps]) =>
        new Promise((done) => {
          const times = [];
          const step = (t) => {
            times.push(t);
            el.scrollLeft += dx;
            el.scrollTop += dy;
            if (times.length < steps) requestAnimationFrame(step);
            else {
              const gaps = times.slice(1).map((x, i) => x - times[i]);
              done({ fps: Math.round(((times.length - 1) / (times[times.length - 1] - times[0])) * 1000), worst: Math.round(Math.max(...gaps)) });
            }
          };
          requestAnimationFrame(step);
        }),
      [dx, dy, steps],
    );
  const dragging = async (scheduler) => {
    // A box the mouse can press: only what is in view is drawn, so a box found before scrolling is gone after it.
    // An appointment brought into the middle first: by now the scrolling above may have left the boxes out of view.
    await scheduler.scrollIntoViewIfNeeded();
    await scheduler.locator('.mx-scheduler__scroll .mx-scheduler__appointment').first().evaluate((el) => el.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' }));
    await page.waitForTimeout(300);
    const r = await scheduler.evaluate((el) => {
      const area = (el.querySelector('.mx-scheduler__line-scroll') ?? el.querySelector('.mx-scheduler__scroll')).getBoundingClientRect();
      const left = Math.max(area.left, 0) + 12;
      const right = Math.min(area.right, innerWidth) - 12;
      const top = Math.max(area.top, 0) + 12;
      const bottom = Math.min(area.bottom, innerHeight) - 12;
      const seen = [];
      for (const item of el.querySelectorAll('.mx-scheduler__scroll .mx-scheduler__appointment')) {
        const b = item.getBoundingClientRect();
        const x = b.left + b.width / 2;
        const y = b.top + b.height / 2;
        const hit = document.elementFromPoint(x, y);
        if (seen.length < 6) seen.push(`${Math.round(x)},${Math.round(y)} ${String(hit?.className).split(' ')[0]}`);
        if (x < left || x > right || y < top || y > bottom) continue;
        if (hit?.closest('.mx-scheduler__appointment') === item) return { x: b.left, y: b.top, width: b.width, height: b.height };
      }
      return { seen: `room ${Math.round(left)}-${Math.round(right)} × ${Math.round(top)}-${Math.round(bottom)}; ${seen.join(' | ')}` };
    });
    check('dragging: a box on screen to take hold of', r && !r.seen, r?.seen);
    if (!r || r.seen) return { fps: 0, worst: 0 };
    await page.evaluate(() => {
      window.__frames = [];
      const run = (window.__run = (window.__run ?? 0) + 1);
      const tick = (t) => {
        if (window.__run !== run) return;
        window.__frames.push(t);
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
    await page.mouse.move(r.x + r.width / 2, r.y + r.height / 2);
    await page.mouse.down();
    for (let i = 0; i < 50; i++) await page.mouse.move(r.x + r.width / 2 + i * 4, r.y + r.height / 2 + i * 2);
    const result = await page.evaluate(() => {
      window.__run++;
      const f = window.__frames;
      const gaps = f.slice(1).map((t, i) => t - f[i]);
      return { fps: Math.round(((f.length - 1) / (f[f.length - 1] - f[0])) * 1000), worst: Math.round(Math.max(...gaps)) };
    });
    check('dragging: the appointment is really held', (await scheduler.locator('.mx-scheduler__appointment[data-draft]').count()) > 0);
    await page.keyboard.press('Escape');
    await page.mouse.up();
    return result;
  };

  // 1,000 resources × 10,000 appointments.
  const timeline = section('timeline');
  const t = timeline.locator('.mx-scheduler');
  await t.locator('.mx-scheduler__line .mx-scheduler__appointment').first().waitFor({ timeout: 30000 });
  await page.waitForTimeout(500);
  await show(t, 'Timeline day');
  await page.waitForTimeout(500);
  numbers.timelineFirstShow = await show(t, 'Timeline week');
  await page.waitForTimeout(500);
  const built = await t.evaluate((el) => ({
    elements: el.querySelectorAll('*').length,
    rows: el.querySelectorAll('.mx-scheduler__line').length,
    cells: el.querySelectorAll('.mx-scheduler__line [data-cell]').length,
    boxes: el.querySelectorAll('.mx-scheduler__line .mx-scheduler__appointment').length,
  }));
  numbers.timelineElements = built.elements;
  check('the timeline week of 1,000 rows shows in under 2.5 s', numbers.timelineFirstShow < 2500, `${numbers.timelineFirstShow} ms`);
  check('only what is in view is built: under 60 rows and 3,000 elements', built.rows < 60 && built.elements < 3000 && built.boxes > 0, JSON.stringify(built));
  const scroller = t.locator('.mx-scheduler__line-scroll');
  numbers.timelineDown = await scrolling(scroller, 0, 60, 120);
  numbers.timelineUp = await scrolling(scroller, 0, -60, 120);
  numbers.timelineAlong = await scrolling(scroller, 40, 0, 120);
  numbers.timelineBack = await scrolling(scroller, -40, 0, 120);
  const after = await t.evaluate((el) => el.querySelectorAll('*').length);
  for (const way of ['Down', 'Up', 'Along', 'Back']) speed(`scrolling ${way.toLowerCase()}: 30 fps or more`, numbers[`timeline${way}`].fps >= 30, JSON.stringify(numbers[`timeline${way}`]));
  check('scrolling builds no more than it drops', after < 3000, String(after));
  // Every day of the week has its tasks drawn as it comes into view: the week the tasks fill is the week shown.
  const days = [];
  for (let day = 0; day < 7; day++) {
    await scroller.evaluate((el, day) => (el.scrollLeft = (el.scrollWidth * (day + 0.5)) / 7 - el.clientWidth / 2), day);
    await page.waitForTimeout(300);
    days.push(
      await scroller.evaluate((el) => {
        const view = el.getBoundingClientRect();
        return [...el.querySelectorAll('.mx-scheduler__appointment')].filter((a) => {
          const r = a.getBoundingClientRect();
          return r.width > 0 && r.right > view.left && r.left < view.right && r.bottom > view.top && r.top < view.bottom;
        }).length;
      }),
    );
  }
  check('every day of the week has its tasks drawn as it comes into view', days.every((n) => n > 0), days.join(' '));
  numbers.timelineDrag = await dragging(t);
  speed('dragging: 30 fps or more', numbers.timelineDrag.fps >= 30, JSON.stringify(numbers.timelineDrag));

  // The keys reach the last row: Ctrl + End brings it into view and focuses its last cell.
  await scroller.evaluate((el) => (el.scrollTop = 0));
  await page.waitForTimeout(200);
  await framesDrawn(page);
  await t.locator('.mx-scheduler__line [data-cell]').first().click();
  // Where focus goes on the way: the cell is built only once the scroll is there, and a key pressed meanwhile acts on
  // what has focus.
  await page.evaluate(() => {
    window.__went = [];
    window.__noteFocus = (e) => window.__went.push(e.target.dataset.cell ?? e.target.className);
    document.addEventListener('focusin', window.__noteFocus, true);
  });
  await page.keyboard.press('Control+End');
  await page.waitForFunction((cell) => document.activeElement?.dataset.cell === cell, `${999 * 7 + 6}:23`, { timeout: 5000 }).catch(() => {});
  const went = await page.evaluate(() => (document.removeEventListener('focusin', window.__noteFocus, true), window.__went));
  check('on the way focus is only on cells and on their scroll box', went.every((to) => /^\d+:\d+$/.test(to) || to.includes('mx-scheduler__scroll')), went.join(' | '));
  const end = await page.evaluate(() => ({
    cell: document.activeElement?.dataset.cell,
    row: document.activeElement?.closest('.mx-scheduler__line')?.querySelector('.mx-scheduler__resource')?.textContent.trim(),
  }));
  check('Ctrl + End goes to the last cell of the last row (Line 1000), built as it comes', end.row === 'Line 1000' && end.cell === `${999 * 7 + 6}:23`, JSON.stringify(end));
  for (const theme of ['light', 'dark']) {
    await useTheme(page, theme);
    await page.addScriptTag({ content: axeSource });
    const violations = await timeline.evaluate(async (el) => (await window.axe.run(el)).violations.map((v) => `${v.id}: ${v.nodes.slice(0, 2).map((n) => n.target.join(' ')).join(' | ')}`));
    check(`the big timeline: axe clean in ${theme}`, violations.length === 0, violations.join(' ;; '));
  }
  await useTheme(page, null);

  // 200 groups in a week: 1,400 columns.
  const groups = section('groups');
  const w = groups.locator('.mx-scheduler');
  await w.scrollIntoViewIfNeeded();
  await w.locator('.mx-scheduler__layer .mx-scheduler__appointment').first().waitFor({ timeout: 30000 });
  await show(w, 'Day');
  await page.waitForTimeout(500);
  numbers.weekFirstShow = await show(w, 'Week');
  await page.waitForTimeout(500);
  const columns = await w.evaluate((el) => ({ elements: el.querySelectorAll('*').length, built: new Set([...el.querySelectorAll('.mx-scheduler__cells [data-cell]')].map((c) => c.dataset.cell.split(':')[0])).size }));
  numbers.weekElements = columns.elements;
  speed('the week of 200 groups shows in under 3 s', numbers.weekFirstShow < 3000, `${numbers.weekFirstShow} ms`);
  check('only the columns in view (and a screen each side) are built, of 1,400', columns.built < 80 && columns.elements < 6000, JSON.stringify(columns));
  const body = w.locator('.mx-scheduler__scroll');
  numbers.weekAlong = await scrolling(body, 40, 0, 120);
  numbers.weekBack = await scrolling(body, -40, 0, 120);
  numbers.weekDown = await scrolling(body, 0, 20, 60);
  for (const way of ['Along', 'Back', 'Down']) speed(`the week, scrolling ${way.toLowerCase()}: 30 fps or more`, numbers[`week${way}`].fps >= 30, JSON.stringify(numbers[`week${way}`]));
  // Scrolled along, one dragged is under the pointer: the cells of a big view are kept by their place in it, not by day.
  for (const left of [0, 3000, 20000]) {
    await body.evaluate((el, left) => ((el.scrollLeft = left), (el.scrollTop = el.scrollHeight / 3)), left);
    await page.waitForTimeout(300);
    await framesDrawn(page);
    const from = await w.evaluate((el) => {
      const area = el.querySelector('.mx-scheduler__scroll').getBoundingClientRect();
      for (const item of el.querySelectorAll('.mx-scheduler__layer .mx-scheduler__appointment')) {
        const b = item.getBoundingClientRect();
        const x = b.left + b.width / 2;
        const y = b.top + b.height / 2;
        if (x < area.left + 120 || x > area.right - 260 || y < area.top + 10 || y > Math.min(area.bottom, innerHeight) - 60) continue;
        if (document.elementFromPoint(x, y)?.closest('.mx-scheduler__appointment') === item) return { x, y, column: Number(item.style.getPropertyValue('--_column')) };
      }
      return null;
    });
    check(`the week scrolled along by ${left}: one to take hold of`, !!from);
    if (!from) continue;
    await page.mouse.move(from.x, from.y);
    await page.mouse.down();
    await page.mouse.move(from.x + 180, from.y + 30, { steps: 6 });
    await framesDrawn(page);
    const over = await w.evaluate((el, [x, y]) => {
      const cell = [...el.querySelectorAll('.mx-scheduler__cells [data-cell]')].find((c) => {
        const r = c.getBoundingClientRect();
        return x >= r.left && x < r.right && y >= r.top && y < r.bottom;
      });
      return { cell: Number(cell?.dataset.cell.split(':')[0]), draft: [...el.querySelectorAll('.mx-scheduler__appointment[data-draft]')].map((b) => Number(b.style.getPropertyValue('--_column'))) };
    }, [from.x + 180, from.y + 30]);
    check(`the week scrolled along by ${left}: one dragged is in the day under the pointer`, over.cell > from.column && over.draft.includes(over.cell), JSON.stringify({ from: from.column, ...over }));
    await page.keyboard.press('Escape');
    await page.mouse.up();
    await framesDrawn(page);
    const back = await w.evaluate((el, column) => ({ drafts: el.querySelectorAll('[data-draft]').length, there: [...el.querySelectorAll('.mx-scheduler__layer .mx-scheduler__appointment')].some((b) => Number(b.style.getPropertyValue('--_column')) === column) }), from.column);
    check(`the week scrolled along by ${left}: taken back it is in its day again`, back.drafts === 0 && back.there, JSON.stringify(back));
  }
  await body.evaluate((el) => (el.scrollLeft = 0));
  await framesDrawn(page);
  numbers.weekDrag = await dragging(w);
  speed('the week, dragging: 25 fps or more', numbers.weekDrag.fps >= 25, JSON.stringify(numbers.weekDrag));
  for (const theme of ['light', 'dark']) {
    await useTheme(page, theme);
    await page.addScriptTag({ content: axeSource });
    const violations = await groups.evaluate(async (el) => (await window.axe.run(el)).violations.map((v) => `${v.id}: ${v.nodes.slice(0, 2).map((n) => n.target.join(' ')).join(' | ')}`));
    check(`the week of 200 groups: axe clean in ${theme}`, violations.length === 0, violations.join(' ;; '));
  }
  await useTheme(page, null);
  console.log(`scheduler big data: ${JSON.stringify(numbers)}`);
}
