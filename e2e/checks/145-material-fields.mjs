/**
 * Real-browser checks of the fields in the material language, where a label floats inside a tall box: the first line
 * of a text area and its label at rest, a colour box's label beside its swatch, the two dates of a date range, an
 * invalid filled box, the tags of a tag box, the switch's thumb, a switch in a form beside floating fields, and an
 * editor in a grid cell.
 */
export default async function ({ page, base, check }) {
  await page.goto(base, { waitUntil: 'load' });
  await page.evaluate(() => localStorage.setItem('mx-docs-design-language', 'material'));
  const open = async (route) => {
    await page.goto(base + route, { waitUntil: 'load' });
    await page.locator('.docs-example__stage').first().waitFor();
    // The fields read what the language sets for them with a round of the page's measures.
    await page.waitForTimeout(600);
  };
  // The middle of the first line of text, and of the label, from the top of the field's box.
  const lineMid = (field) =>
    field.evaluate((el) => {
      const input = el.querySelector('input, textarea');
      const box = el.querySelector(':scope > .mx-field__body > .mx-field__box').getBoundingClientRect();
      const s = getComputedStyle(input), r = input.getBoundingClientRect();
      const top = r.top + parseFloat(s.paddingTop) + parseFloat(s.borderTopWidth);
      const line = input.tagName === 'TEXTAREA' ? parseFloat(s.lineHeight) : r.bottom - parseFloat(s.paddingBottom) - parseFloat(s.borderBottomWidth) - top;
      const label = el.querySelector(':scope > .mx-field__label').getBoundingClientRect();
      return { line: top + line / 2 - box.top, label: label.top + label.height / 2 - box.top };
    });
  try {
    await open('textbox');
    check('the language is material', (await page.evaluate(() => document.documentElement.getAttribute('data-design-language'))) === 'material');
    const textLine = (await lineMid(page.locator('.docs-example__stage .mx-text-box').first())).line;

    await open('textarea');
    const areas = page.locator('.docs-example__stage .mx-text-area[data-label-mode="floating"]');
    for (const resize of ['vertical', 'none']) {
      await areas.evaluateAll((els, resize) => els.forEach((el) => (el.dataset.resize = resize)), resize);
      const areaLine = (await lineMid(areas.first())).line;
      check(`a text area (resize ${resize}) under a floating label has its first line where a text box has its line`, Math.abs(areaLine - textLine) <= 1, `${areaLine} vs ${textLine}`);
      const empty = await lineMid(page.locator('.docs-example__stage .mx-text-area[data-label-mode="floating"]:not([data-filled], [data-placeholder])').first());
      check(`…and an empty one (resize ${resize}) rests its label on that line`, Math.abs(empty.label - empty.line) <= 1, JSON.stringify(empty));
    }

    await open('colorbox');
    const color = await page.locator('.docs-example__stage .mx-color-box').first().evaluate((el) => ({
      label: el.querySelector(':scope > .mx-field__label').getBoundingClientRect().left,
      text: el.querySelector('.mx-field__control').getBoundingClientRect().left,
    }));
    check('a colour box floats its label where the hex starts, after the swatch', Math.abs(color.label - color.text) <= 1, JSON.stringify(color));

    await open('daterangebox');
    const range = await page.locator('.docs-example__stage .mx-date-range-box').first().evaluate((el) => {
      const middle = (selector) => { const r = el.querySelector(selector).getBoundingClientRect(); return r.top + r.height / 2; };
      return {
        cut: [...el.querySelectorAll('input')].filter((input) => input.scrollWidth > input.clientWidth).length,
        start: middle('.mx-field__control'),
        separator: middle('.mx-date-range-box__separator'),
        end: middle('.mx-date-range-box__end'),
      };
    });
    check('a date range shows both its dates whole', range.cut === 0, JSON.stringify(range));
    check('…and its end date and separator stand on the start date\'s line', Math.abs(range.end - range.start) <= 1 && Math.abs(range.separator - range.start) <= 1, JSON.stringify(range));

    await open('textbox');
    const box = page.locator('.docs-example__stage .mx-text-box').first();
    await box.evaluate((el) => el.setAttribute('data-invalid', ''));
    // Past the frame's colour transition.
    await page.waitForTimeout(400);
    const invalid = () =>
      box.evaluate((el) => {
        const frame = getComputedStyle(el.querySelector('.mx-field__frame'));
        return { top: frame.borderTopColor, bottom: frame.borderBottomColor, label: getComputedStyle(el.querySelector(':scope > .mx-field__label')).color };
      });
    const resting = await invalid();
    check('an invalid filled box is marked by its bottom line only', resting.top === 'rgba(0, 0, 0, 0)' && resting.bottom !== resting.top, JSON.stringify(resting));
    await box.locator('input').focus();
    await page.waitForTimeout(400);
    const focused = await invalid();
    check('…and its label stays the error colour while it has focus', focused.label === resting.label && focused.bottom === resting.bottom, JSON.stringify({ resting, focused }));

    await open('tagbox');
    const tags = await page.locator('.docs-example__stage .mx-tag-box').first().evaluate((el) => {
      const tag = el.querySelector('.mx-tag-box__tag').getBoundingClientRect();
      const text = el.querySelector('.mx-tag-box__tag-text').getBoundingClientRect();
      return { tag: tag.height, text: text.height };
    });
    check('a tag box keeps its tags tall enough for their text', tags.tag >= tags.text + 4, JSON.stringify(tags));

    await open('switch');
    const thumbs = await page.locator('.docs-example__stage').nth(2).evaluate((stage) =>
      [...stage.querySelectorAll('.mx-switch')].map((s) => ({ on: s.getAttribute('data-state') === 'checked', size: s.querySelector('.mx-switch__thumb').getBoundingClientRect().height })),
    );
    const on = thumbs.find((t) => t.on), off = thumbs.find((t) => !t.on);
    check('a switch that is off has a smaller thumb than one that is on', !!on && !!off && off.size < on.size, JSON.stringify(thumbs));

    await page.goto(base + 'showcase', { waitUntil: 'load' });
    await page.locator('.mx-form-layout .mx-switch').first().waitFor();
    await page.waitForTimeout(600);
    const row = await page.evaluate(() => {
      const middle = (el) => { const r = el.getBoundingClientRect(); return r.top + r.height / 2; };
      const form = document.querySelector('.mx-form-layout');
      const toggle = form.querySelector('.mx-switch');
      // The floating field on the switch's row: its box starts where the switch's does.
      const top = toggle.querySelector('.mx-field__box').getBoundingClientRect().top;
      const box = [...form.querySelectorAll('.mx-field[data-label-mode="floating"] > .mx-field__body > .mx-field__box')].find((b) => Math.abs(b.getBoundingClientRect().top - top) < 1);
      return { field: box ? middle(box) : null, switch: middle(toggle.querySelector('.mx-switch__input')) };
    });
    check('a switch in a form stands in the middle of the floating fields beside it', Math.abs(row.field - row.switch) <= 1, JSON.stringify(row));

    await open('datagrid/editing');
    const grid = page.locator('.mx-data-grid').first();
    await grid.scrollIntoViewIfNeeded();
    const cell = grid.locator('.mx-data-grid__body .mx-data-grid__row[aria-rowindex="3"] [data-field="customer"]');
    const cellSize = await cell.evaluate((el) => getComputedStyle(el).fontSize);
    await cell.click();
    await page.keyboard.press('F2');
    await page.locator('.mx-field[data-in-cell] input').first().waitFor();
    const editorSize = await page.locator('.mx-field[data-in-cell] input').first().evaluate((el) => getComputedStyle(el).fontSize);
    check('an editor in a grid cell writes at the cell\'s size', editorSize === cellSize, `${editorSize} vs ${cellSize}`);
    await page.keyboard.press('Escape');
  } finally {
    await page.evaluate(() => localStorage.removeItem('mx-docs-design-language'));
  }
}
