/**
 * Real-browser check of the styles of text in HtmlEditor (color, highlight, font, size) and of an editor that fills
 * its place: what the HTML carries is drawn, the toolbar and the ribbon give and show them, the color dialog works
 * with the pointer and the keys, a paste keeps them, an editor without `textStyles` drops them, and `height="100%"`
 * fits the editor into its box exactly. The text's own colors change with the theme, not after it.
 */
import { useTheme } from '../theme.mjs';

export default async function ({ page, base, check }) {
  await page.goto(base + 'htmleditor', { waitUntil: 'load' });
  const section = page.locator('section[aria-labelledby="styles"]');
  const surface = section.locator('.mx-html-editor__surface').first();
  await surface.waitFor({ timeout: 10000 });
  await section.scrollIntoViewIfNeeded();
  const value = async () => (await section.locator('.he-html output').textContent()) ?? '';
  const settle = () => page.waitForTimeout(150);
  const dialog = page.locator('.mx-html-editor__dialog[role="dialog"]');
  const focusInText = () => surface.evaluate((el) => el === document.activeElement);
  /** Selects the first run of `text` in the editor, with the page's own selection. */
  const select = async (text) => {
    await surface.evaluate((el, text) => {
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        const at = node.data.indexOf(text);
        if (at < 0) continue;
        el.focus();
        getSelection().setBaseAndExtent(node, at, node, at + text.length);
        return;
      }
      throw new Error(`no text "${text}"`);
    }, text);
    await settle();
  };
  const styleOf = (text, names) =>
    surface.evaluate(
      (el, { text, names }) => {
        const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
        for (let node = walker.nextNode(); node; node = walker.nextNode()) {
          if (!node.data.includes(text)) continue;
          const style = getComputedStyle(node.parentElement);
          return Object.fromEntries(names.map((name) => [name, style.getPropertyValue(name)]));
        }
        return null;
      },
      { text, names },
    );
  const bar = section.locator('.mx-html-editor__toolbar');
  // The line of a color command, wherever the command is: in the bar, or waiting in its "more" menu.
  const markOf = (name) => bar.locator(`button[title="${name}"] .mx-html-editor__color-mark`).first().evaluate((el) => getComputedStyle(el).backgroundColor);
  /** Presses a command of the bar: its button where it fits, else its item in the bar's "more" menu. */
  const press = async (name) => {
    const button = bar.getByRole('button', { name, exact: true }).first();
    if (await button.isVisible().catch(() => false)) return button.click();
    await bar.getByRole('button', { name: 'More options', exact: true }).click();
    await page.getByRole('menuitem', { name, exact: true }).first().click();
  };

  // What the HTML carries is drawn.
  const title = await styleOf('Quarterly review', ['color', 'font-family', 'font-size']);
  check('a color, a font and a size of the HTML are drawn', title.color === 'rgb(24, 100, 171)' && title['font-family'].startsWith('Georgia') && title['font-size'] === '24px', JSON.stringify(title));
  const open = await styleOf('still open', ['background-color']);
  check('a highlight of the HTML is drawn', open['background-color'] === 'rgb(255, 212, 59)', JSON.stringify(open));

  // The bars show what the selection has.
  await select('Quarterly review');
  check('the font list names the font of the selection', (await section.getByRole('button', { name: 'Georgia', exact: true }).count()) === 1, '');
  check('the size list names its size', (await section.getByRole('button', { name: '18pt', exact: true }).count()) === 1, '');
  check('the text color command shows its color', (await markOf('Text color')) === 'rgb(24, 100, 171)', await markOf('Text color'));
  await select('Revenue');
  check('and no color where the text has none', (await markOf('Text color')) === 'rgba(0, 0, 0, 0)', await markOf('Text color'));

  // The color dialog: a color of the editor's with one press.
  await press('Text color');
  await dialog.waitFor({ timeout: 3000 });
  check('the text color command opens a dialog named by it, with focus in it', (await dialog.getAttribute('aria-label')) === 'Text color' && (await dialog.evaluate((el) => el.contains(document.activeElement))), '');
  const box = await dialog.boundingBox();
  const view = page.viewportSize();
  check('the dialog is inside the window', box.x >= 0 && box.y >= 0 && box.x + box.width <= view.width && box.y + box.height <= view.height, JSON.stringify(box));
  await dialog.locator('.mx-color-picker__swatch[data-color="#c00000"]').click();
  await settle();
  check('a color of the dialog is given with one press, and the dialog closes', (await dialog.count()) === 0 && (await value()).includes('<span style="color: #c00000">Revenue</span>'), await value());
  check('focus is back in the text', await focusInText(), '');
  check('the command shows the color given', (await markOf('Text color')) === 'rgb(192, 0, 0)', await markOf('Text color'));
  check('the text is drawn in it', (await styleOf('Revenue', ['color'])).color === 'rgb(192, 0, 0)', '');
  await page.keyboard.press('Control+z');
  await settle();
  check('undo takes the color back in one step', !(await value()).includes('#c00000'), await value());
  await page.keyboard.press('Control+y');
  await settle();
  check('and redo gives it again', (await value()).includes('<span style="color: #c00000">Revenue</span>'), await value());

  // The dialog with the keys: Escape leaves the text as it was; a typed color is applied.
  await select('Revenue');
  await press('Highlight color');
  await dialog.waitFor({ timeout: 3000 });
  await page.keyboard.press('Escape');
  await settle();
  check('Escape closes the dialog, changes nothing and returns focus to the text', (await dialog.count()) === 0 && !(await value()).includes('background-color: #c') && (await focusInText()), await value());
  await press('Highlight color');
  await dialog.waitFor({ timeout: 3000 });
  const hex = dialog.getByRole('textbox', { name: 'Hex' });
  await hex.fill('#00ff00');
  await hex.press('Enter');
  await settle();
  check('Enter in the picker is the picker’s: the dialog stays', (await dialog.count()) === 1, '');
  await dialog.getByRole('button', { name: 'Apply', exact: true }).click();
  await settle();
  check('a color made in the picker is given with Apply', (await value()).includes('<span style="color: #c00000; background-color: #00ff00">Revenue</span>'), await value());
  await select('Revenue');
  await press('Highlight color');
  await dialog.waitFor({ timeout: 3000 });
  await dialog.getByRole('button', { name: 'No color', exact: true }).click();
  await settle();
  check('“No color” takes the highlight off and keeps the text color', (await value()).includes('<span style="color: #c00000">Revenue</span>') && !(await value()).includes('#00ff00'), await value());

  // The lists.
  await select('Revenue');
  await press('Font');
  await page.getByRole('menuitemradio', { name: 'Verdana', exact: true }).click();
  await settle();
  check('the font list gives a font', (await value()).includes('<span style="color: #c00000; font-family: Verdana, Geneva, sans-serif">Revenue</span>'), await value());
  check('and names it', (await section.getByRole('button', { name: 'Verdana', exact: true }).count()) === 1 && (await focusInText()), '');
  await press('Font size');
  await page.getByRole('menuitemradio', { name: '20pt', exact: true }).click();
  await settle();
  const revenue = await styleOf('Revenue', ['font-family', 'font-size', 'color']);
  check('the size list gives a size, drawn with the font and the color', revenue['font-size'].startsWith('26.6') && revenue['font-family'].startsWith('Verdana') && revenue.color === 'rgb(192, 0, 0)', JSON.stringify(revenue));
  await press('Verdana');
  const checked = await page.getByRole('menuitemradio', { checked: true }).allTextContents();
  check('the list marks the font the selection has', checked.join('|').includes('Verdana'), checked.join('|'));
  await page.getByRole('menuitemradio', { name: 'Default font', exact: true }).click();
  await settle();
  check('its first choice takes the font off', (await value()).includes('<span style="color: #c00000; font-size: 20pt">Revenue</span>'), await value());

  // From code, and typing on.
  await select('planning desk');
  await section.getByRole('button', { name: 'Color of the selection', exact: true }).click();
  check('commandValue tells the color of the selection', (await section.locator('.he-color').textContent()) === '#5f5f5f', await section.locator('.he-color').textContent());
  await surface.click();
  await page.keyboard.press('Control+End');
  await section.getByRole('button', { name: 'Dark red', exact: true }).click();
  await surface.focus();
  await page.keyboard.type(' Thanks');
  await settle();
  check('a color given at a caret colors what is typed next', /<span style="color: #c00000[^"]*"> Thanks<\/span><\/p>$/.test(await value()), await value());

  // A paste keeps the styles of what it carries, and nothing else of its styles.
  await page.keyboard.press('Control+End');
  await surface.evaluate((el) => {
    const data = new DataTransfer();
    data.setData(
      'text/html',
      `<p class="MsoNormal"><span style='font-size:11.0pt;font-family:"Calibri",sans-serif;color:#1F497D;position:fixed;background:url(javascript:window.__pwned=1)'>From mail</span><font color="red" size="5" onclick="window.__pwned=2"> big</font></p>`,
    );
    el.dispatchEvent(new ClipboardEvent('paste', { clipboardData: data, bubbles: true, cancelable: true }));
  });
  await settle();
  const pasted = await value();
  check(
    'a paste keeps the color, the font and the size, and no other style',
    pasted.includes('<span style="color: #1f497d; font-family: Calibri, sans-serif; font-size: 11pt">From mail</span>') && pasted.includes('<span style="color: #ff0000; font-size: 18pt"> big</span>') && !/position|url\(|javascript|onclick/.test(pasted) && !(await page.evaluate(() => window.__pwned)),
    pasted,
  );

  // Clearing the formatting takes them off.
  await select('From mail');
  await page.keyboard.press('Control+\\');
  await settle();
  // The paste went on in the last paragraph: its text stands there bare now, between the styled runs around it.
  check('clearing the formatting takes the styles off', (await value()).includes('</span>From mail<span style="color: #ff0000; font-size: 18pt"> big</span></p>'), await value());

  // An editor that keeps no text styles.
  const before = await value();
  await section.getByRole('switch', { name: 'Keep the styles of text' }).click();
  await settle();
  check('without textStyles the editor draws none', (await surface.locator('span[style]').count()) === 0, '');
  const offered = [];
  for (const name of ['Text color', 'Highlight color', 'Font', 'Font size']) if ((await bar.getByRole('button', { name, exact: true }).count()) > 0) offered.push(name);
  // Nor in the bar's "more" menu, where the items that do not fit wait.
  await bar.getByRole('button', { name: 'More options', exact: true }).click();
  for (const name of ['Text color', 'Highlight color', 'Font', 'Font size']) if ((await page.getByRole('menuitem', { name, exact: true }).count()) > 0) offered.push(`more: ${name}`);
  await page.keyboard.press('Escape');
  check('and shows no command for them, in the bar or in its “more” menu', offered.length === 0, offered.join(', '));
  await section.getByRole('switch', { name: 'Keep the styles of text' }).click();
  await settle();
  check('turned on again, the styles of its HTML are back', (await surface.locator('span[style]').count()) > 0 && (await value()) === before, '');

  // The ribbon has the same commands.
  const ribbonSection = page.locator('section[aria-labelledby="ribbon"]');
  await ribbonSection.scrollIntoViewIfNeeded();
  if ((await ribbonSection.locator('.mx-html-editor__ribbon').count()) === 0) await ribbonSection.getByRole('switch', { name: 'Ribbon' }).click();
  await ribbonSection.locator('.mx-html-editor__ribbon').waitFor({ timeout: 5000 });
  const ribbonSurface = ribbonSection.locator('.mx-html-editor__surface');
  await ribbonSurface.locator('p').first().dblclick();
  await settle();
  const ribbon = ribbonSection.locator('.mx-html-editor__ribbon');
  check('the Font group shows its commands at the width of the page', await ribbon.locator('.mx-html-editor__font-list').isVisible(), '');
  check('with History and Paragraph beside it', (await ribbon.getByRole('button', { name: 'Undo', exact: true }).isVisible()) && (await ribbon.getByRole('button', { name: 'Bulleted list', exact: true }).isVisible()), '');
  await ribbon.getByRole('button', { name: 'Text color', exact: true }).first().click();
  await dialog.waitFor({ timeout: 3000 });
  await dialog.locator('.mx-color-picker__swatch[data-color="#1971c2"]').click();
  await settle();
  check('the ribbon’s color command gives a color', (await ribbonSurface.locator('span[style*="color"]').count()) > 0, '');
  // The lists are drop-downs: a choice gives the font, the list shows it, clearing it takes the font off.
  await ribbonSurface.locator('p').first().dblclick();
  await ribbon.locator('.mx-html-editor__font-list').click();
  await page.getByRole('option', { name: 'Georgia', exact: true }).click();
  await settle();
  check('its font list gives a font', (await ribbonSurface.locator('span[style*="Georgia"]').count()) > 0, '');
  check('and focus is back in the text', await ribbonSurface.evaluate((el) => el === document.activeElement), '');
  check('the list shows the font of the selection', ((await ribbon.locator('.mx-html-editor__font-list').textContent()) ?? '').includes('Georgia'), await ribbon.locator('.mx-html-editor__font-list').textContent());
  await ribbon.locator('.mx-html-editor__size-list').click();
  await page.getByRole('option', { name: '24pt', exact: true }).click();
  await settle();
  check('its size list gives a size', (await ribbonSurface.locator('span[style*="24pt"]').count()) > 0, '');

  // A theme switch: the text's own colors are the new theme's while the background still fades to it. The fade is made
  // long, so that it still runs when the colors are read, however few frames the machine draws.
  const turn = (theme) =>
    surface.evaluate(async (el, theme) => {
      const words = [...el.querySelectorAll('span')].find((span) => span.style.color);
      const box = el.closest('.mx-field__box');
      box.style.transitionDuration = '2s';
      document.documentElement.dataset.theme = theme;
      const fade = () => box.getAnimations().find((a) => a.transitionProperty === 'background-color');
      const wait = (ms) => new Promise((done) => setTimeout(done, ms));
      const color = () => getComputedStyle(words).color;
      await wait(500);
      const during = !!fade();
      const colors = [color()];
      await fade()?.finished;
      await wait(300);
      colors.push(color());
      box.style.transitionDuration = '';
      return { during, colors };
    }, theme);
  await useTheme(page, 'light');
  await settle();
  const light = await turn('light');
  const toDark = await turn('dark');
  const toLight = await turn('light');
  check('on a dark theme the text\'s colors change with the theme, while its background still fades', toDark.during && new Set(toDark.colors).size === 1 && toDark.colors[0] !== light.colors[0], JSON.stringify(toDark));
  check('and back on a light one', new Set(toLight.colors).size === 1 && toLight.colors[0] === light.colors[0], JSON.stringify(toLight));
  await useTheme(page, null);

  // An editor that fills its place.
  const fill = page.locator('section[aria-labelledby="height"] .he-fill');
  await fill.scrollIntoViewIfNeeded();
  const measure = () =>
    fill.evaluate((el) => {
      const r = (node) => node.getBoundingClientRect();
      const field = el.querySelector('.mx-html-editor');
      const text = el.querySelector('.mx-html-editor__surface');
      const bar = el.querySelector('.mx-html-editor__bar');
      const message = el.querySelector('.mx-field__message');
      return {
        box: r(el).height,
        field: r(field).height,
        widths: [r(el).width, r(field).width],
        bottoms: [r(el).bottom, r(field).bottom, message ? r(message).bottom : 0],
        barShown: r(bar).height > 0 && r(bar).top >= r(el).top,
        textHeight: r(text).height,
        scrolls: text.scrollHeight > text.clientHeight,
        pageOverflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
      };
    });
  let m = await measure();
  check('with height 100% the field is as high and as wide as its place', Math.abs(m.box - m.field) < 1 && Math.abs(m.widths[0] - m.widths[1]) < 1, JSON.stringify(m));
  check('the label, the bar and the message are inside it', m.barShown && m.bottoms[2] <= m.bottoms[0] + 0.5, JSON.stringify(m));
  check('the text area takes the rest and scrolls', m.textHeight > 40 && m.scrolls, JSON.stringify(m));
  const first = m.textHeight;
  await page.locator('section[aria-labelledby="height"]').getByRole('button', { name: 'Taller', exact: true }).click();
  await settle();
  m = await measure();
  check('the editor follows its place when the place grows', Math.abs(m.box - m.field) < 1 && m.textHeight > first + 40, JSON.stringify(m));
  for (let i = 0; i < 3; i++) await page.locator('section[aria-labelledby="height"]').getByRole('button', { name: 'Shorter', exact: true }).click();
  await settle();
  m = await measure();
  check('and when it shrinks, down to a small place', Math.abs(m.box - m.field) < 1 && m.bottoms[2] <= m.bottoms[0] + 0.5 && m.scrolls, JSON.stringify(m));
}
