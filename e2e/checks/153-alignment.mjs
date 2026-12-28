/**
 * Real-browser checks of parts that stand in line with each other, in every design language: a dialog's title over its
 * content, an action sheet's title over its message and its actions, a drawer's list as wide as the drawer, a popover
 * without the browser's own padding, a toast's close button and a timeline's dot on the middle of the first line, the
 * line of a timeline under its dots, a chart's buttons beside its title; in high contrast the shapes that only a soft
 * fill draws elsewhere; and the wash behind a scheduler's hours outside work.
 */
import { designLanguages } from '../languages.mjs';
import { useTheme } from '../theme.mjs';

export default async function ({ page, base, check }) {
  /** Runs `read` in the page in each design language; fails with what the languages out of line gave. */
  const everywhere = async (text, read, right) => {
    const wrong = [];
    for (const language of designLanguages) {
      await page.evaluate((l) => (document.documentElement.dataset.designLanguage = l), language);
      await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
      const seen = await page.evaluate(read);
      if (!right(seen)) wrong.push(`${language} ${JSON.stringify(seen)}`);
    }
    check(text, wrong.length === 0, wrong.join('; '));
  };
  const open = async (path, button, shown) => {
    await page.goto(base + path, { waitUntil: 'load' });
    if (button) await page.getByRole('button', { name: button, exact: true }).first().click();
    await page.locator(shown).first().waitFor();
    await page.evaluate(() => {
      // Where the first line of text drawn in an element stands.
      window.lineOf = (e) => {
        const texts = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
        const r = document.createRange();
        while (texts.nextNode()) {
          r.selectNodeContents(texts.currentNode);
          if (r.getClientRects().length) return r.getClientRects()[0];
        }
      };
      window.middleOf = (r) => r.top + r.height / 2;
    });
  };
  // A border on one side only is a pixel; a pixel more is out of line.
  const near = (a, b) => Math.abs(a - b) < 1.5;

  await open('window', 'Rename… (class, modal)', 'dialog.mx-form:modal');
  await everywhere(
    "a dialog's title stands over its content",
    () => {
      const form = document.querySelector('dialog.mx-form:modal');
      return [lineOf(form.querySelector('.mx-form__title')).left, form.querySelector('.mx-form__content').firstElementChild.getBoundingClientRect().left];
    },
    ([title, body]) => near(title, body),
  );

  await open('actionsheet', 'Actions…', '.mx-action-sheet [role^=menuitem]');
  await everywhere(
    "an action sheet's title, message and actions start together, its separators are as wide as the actions",
    () => {
      const sheet = [...document.querySelectorAll('.mx-action-sheet')].find((e) => e.checkVisibility());
      const action = [...sheet.querySelectorAll('[role^=menuitem]')].find((e) => e.checkVisibility());
      const item = action.getBoundingClientRect();
      const separator = sheet.querySelector('[role=separator]').getBoundingClientRect();
      return {
        starts: [sheet.querySelector('.mx-bottom-sheet__title'), sheet.querySelector('.mx-action-sheet__message'), action].map((e) => Math.round(lineOf(e).left)),
        widths: [item.width, separator.width],
      };
    },
    ({ starts, widths }) => near(starts[0], starts[1]) && near(starts[0], starts[2]) && near(...widths),
  );

  await open('drawer', 'Menu', '.mx-drawer [role=listbox]');
  await everywhere(
    "a drawer's list takes its whole width",
    () => {
      const list = [...document.querySelectorAll('.mx-drawer [role=listbox]')].find((e) => e.checkVisibility()).closest('.mx-list-box, .mx-field');
      const panel = list.closest('.mx-drawer__panel').getBoundingClientRect();
      const r = list.getBoundingClientRect();
      return [r.left - panel.left, panel.right - r.right];
    },
    ([start, end]) => near(start, end),
  );

  await open('popover', 'Rename', '.mx-popover:popover-open');
  await everywhere("a popover has no padding of the browser's", () => getComputedStyle(document.querySelector('.mx-popover:popover-open')).padding, (padding) => padding === '0px');

  await open('toast', 'danger', '.mx-toast__close');
  await everywhere(
    "a toast's close button stands on the middle of its line",
    () => {
      const toast = document.querySelector('.mx-toast');
      return [middleOf(lineOf(toast.querySelector('.mx-toast__body'))), middleOf(toast.querySelector('.mx-toast__close').getBoundingClientRect())];
    },
    ([line, close]) => near(line, close),
  );

  await open('timeline', null, '.mx-timeline[data-orientation=vertical] .mx-timeline__dot');
  await everywhere(
    "a timeline's dot stands beside the first line of its card",
    () => {
      const item = document.querySelector('.mx-timeline[data-orientation=vertical] .mx-timeline__item');
      return [middleOf(item.querySelector('.mx-timeline__dot').getBoundingClientRect()), middleOf(lineOf(item.querySelector('.mx-timeline__card')))];
    },
    ([dot, line]) => near(dot, line),
  );
  // The inside of a dot looks the same with the line and without it.
  const dot = page.locator('.mx-timeline[data-orientation=horizontal] .mx-timeline__dot').nth(1);
  await dot.scrollIntoViewIfNeeded();
  const lined = [];
  for (const language of designLanguages) {
    await page.evaluate((l) => (document.documentElement.dataset.designLanguage = l), language);
    await page.waitForTimeout(300);
    const r = await dot.boundingBox();
    const clip = { x: r.x + 4, y: r.y + 4, width: r.width - 8, height: r.height - 8 };
    const seen = await page.screenshot({ clip });
    const style = await page.addStyleTag({ content: '.mx-timeline__item::before, .mx-timeline__item::after { visibility: hidden }' });
    if (!seen.equals(await page.screenshot({ clip }))) lined.push(language);
    await style.evaluate((e) => e.remove());
  }
  check("a timeline's line runs under its dots", lined.length === 0, lined.join(', '));

  await open('chart', null, '.mx-chart__tools button');
  await everywhere(
    "a chart's buttons stand on the middle of its title",
    () => {
      const head = [...document.querySelectorAll('.mx-chart__head')].find((h) => h.querySelector('.mx-chart__title')?.checkVisibility() && [...h.querySelectorAll('.mx-chart__tools button')].some((b) => b.checkVisibility()));
      const button = [...head.querySelectorAll('.mx-chart__tools button')].find((b) => b.checkVisibility());
      return [middleOf(head.querySelector('.mx-chart__titles').getBoundingClientRect()), middleOf(button.getBoundingClientRect())];
    },
    ([titles, button]) => near(titles, button),
  );

  // High contrast has no soft fills: an outline draws the shape. In the other themes there is none.
  const outlines = {
    chip: () => getComputedStyle(document.querySelector('.mx-chip:not([data-variant=outline])')).borderTopColor,
    avatar: () => getComputedStyle(document.querySelector('.mx-avatar')).boxShadow,
    badge: () => getComputedStyle(document.querySelector('.mx-badge[data-variant=subtle]')).boxShadow,
    buttongroup: () => getComputedStyle(document.querySelector('.mx-button-group > [aria-checked=true], .mx-button-group > [aria-pressed=true]')).boxShadow,
    progress: () => getComputedStyle(document.querySelector('.mx-progress[data-state=indeterminate] .mx-progress__bar')).boxShadow,
  };
  const white = /rgb\(255, 255, 255\)/;
  for (const [path, read] of Object.entries(outlines)) {
    await open(path, null, { chip: '.mx-chip', avatar: '.mx-avatar', badge: '.mx-badge[data-variant=subtle]', buttongroup: '.mx-button-group', progress: '.mx-progress[data-state=indeterminate] .mx-progress__bar' }[path]);
    await useTheme(page, 'high-contrast');
    await everywhere(`high contrast outlines the shape: ${path}`, read, (v) => white.test(v));
    await useTheme(page, 'light');
    await everywhere(`…and the light theme does not: ${path}`, read, (v) => !white.test(v));
  }

  // The wash behind the hours outside work stays lighter than a pressed control.
  const off = '.mx-scheduler__cells .mx-scheduler__cell:not([data-work])';
  await open('scheduler', null, off);
  await everywhere(
    'the hours outside work are a light wash',
    `(() => {
      const c = document.createElement('canvas').getContext('2d');
      for (const fill of ['white', getComputedStyle(document.querySelector('${off}')).backgroundColor]) {
        c.fillStyle = fill;
        c.fillRect(0, 0, 1, 1);
      }
      return Math.min(...c.getImageData(0, 0, 1, 1).data.slice(0, 3));
    })()`,
    (least) => least >= 240 && least < 255,
  );
}
