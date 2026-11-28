/** Real-browser checks of a Diagram's node and connection events, its text edited in place and its connections' statuses. */
export default async function ({ page, base, check, axeSource }) {
  // A bounded wait on a state in the page; the check after it reads whatever state was reached.
  const settle = (fn, arg) => page.waitForFunction(fn, arg, { timeout: 10000 }).catch(() => {});
  const middle = (b) => ({ x: b.x + b.width / 2, y: b.y + b.height / 2 });

  // Clicks, menus and hovering: the app's menu opens at the pointer, and on the node under the keys.
  await page.goto(base + 'diagram/editing', { waitUntil: 'load' });
  const items = page.locator('section[aria-labelledby="items"] .docs-example');
  const itemNode = (text) => items.locator('.mx-diagram__node', { hasText: text });
  await itemNode('Review').waitFor();
  // The pointer reaches only what is on the screen.
  await items.scrollIntoViewIfNeeded();
  await page.waitForTimeout(400);
  const said = () => items.locator('output').textContent();
  const review = middle(await itemNode('Review').boundingBox());
  await page.mouse.move(review.x, review.y);
  await settle((el) => el.textContent.startsWith('Over Review.'), await items.locator('output').elementHandle());
  check('the pointer over a node names it', (await said()).startsWith('Over Review.'), await said());

  await page.mouse.click(review.x, review.y, { button: 'right' });
  const menu = page.getByRole('menu', { name: 'Node' });
  await menu.waitFor({ timeout: 3000 }).catch(() => {});
  const at = await menu.boundingBox({ timeout: 3000 }).catch(() => null);
  check('a right click opens the app’s menu at the pointer', !!at && Math.abs(at.x - review.x) < 24 && Math.abs(at.y - review.y) < 24, JSON.stringify({ at, review }));
  await page.getByRole('menuitem', { name: 'Rename' }).click();
  const editor = items.getByRole('textbox', { name: 'Text of Review' });
  await editor.waitFor({ timeout: 3000 }).catch(() => {});
  check('Rename opens the editor of the node’s text, named for it and focused', (await editor.count()) === 1 && (await editor.evaluate((el) => document.activeElement === el)));
  await page.keyboard.type('Edit');
  await page.keyboard.press('Enter');
  check('Enter writes the text, and the editor goes', (await itemNode('Edit').count()) === 1 && (await items.locator('.mx-diagram__text-editor').count()) === 0);

  // The keys: Shift+F10 on the node under them opens the menu there.
  await page.keyboard.press('Escape');
  await page.keyboard.press('Enter');
  await page.keyboard.press('Shift+F10');
  await menu.waitFor({ timeout: 3000 }).catch(() => {});
  check('Shift+F10 opens the menu of the node under the keys', await menu.isVisible());
  await page.keyboard.press('Escape');

  // A double click on a connection marks it done.
  const line = items.locator('.mx-diagram__edge[data-id="e1"]');
  const onLine = await line.locator('.mx-diagram__edge-line').evaluate((path) => {
    const p = path.getPointAtLength(path.getTotalLength() / 2);
    const m = path.getScreenCTM();
    return { x: p.x * m.a + p.y * m.c + m.e, y: p.x * m.b + p.y * m.d + m.f };
  });
  await page.mouse.dblclick(onLine.x, onLine.y);
  await settle((el) => el.getAttribute('data-status') === 'done', await line.elementHandle());
  check('a double click on a connection marks it done in the look’s color', (await line.getAttribute('data-status')) === 'done', await line.getAttribute('data-status'));

  // Text edited in place: an empty text is refused, a text is trimmed, F2 opens the editor, and axe finds nothing.
  const texts = page.locator('section[aria-labelledby="text"] .docs-example');
  const textNode = (text) => texts.locator('.mx-diagram__node', { hasText: text });
  await texts.scrollIntoViewIfNeeded();
  const write = middle(await texts.locator('.mx-diagram__node-text', { hasText: 'Write' }).boundingBox());
  await page.mouse.dblclick(write.x, write.y);
  const textEditor = texts.getByRole('textbox', { name: 'Text of Write' });
  await textEditor.waitFor({ timeout: 3000 }).catch(() => {});
  await page.keyboard.press('Control+A');
  await page.keyboard.type('   ');
  await page.keyboard.press('Enter');
  check('an empty text is refused', (await textNode('Write').count()) === 1 && (await texts.locator('output').textContent()) === 'No text changed yet.');
  await page.mouse.dblclick(write.x, write.y);
  await textEditor.waitFor({ timeout: 3000 }).catch(() => {});
  await page.keyboard.press('Control+A');
  await page.keyboard.type('  Draft  ');
  await page.keyboard.press('Tab');
  await settle((el) => el.textContent === 'Write is now Draft.', await texts.locator('output').elementHandle());
  check('leaving the editor writes the text, trimmed', (await textNode('Draft').count()) === 1 && (await texts.locator('output').textContent()) === 'Write is now Draft.', await texts.locator('output').textContent());
  await texts.locator('.mx-diagram').focus();
  await page.keyboard.press('Control+Z');
  check('undo gives the old text back', (await textNode('Write').count()) === 1);
  await page.keyboard.press('Enter');
  await page.keyboard.press('F2');
  await texts.locator('.mx-diagram__text-editor').waitFor({ timeout: 3000 }).catch(() => {});
  check('F2 opens the editor on the node under the keys', (await texts.locator('.mx-diagram__text-editor').count()) === 1);
  await page.addScriptTag({ content: axeSource });
  const violations = await page.evaluate(async () => (await window.axe.run(document.querySelector('section[aria-labelledby="text"]'))).violations.map((v) => v.id));
  check('axe finds nothing with the editor open', violations.length === 0, violations.join(', '));
  await page.keyboard.press('Escape');
  check('Escape closes the editor and keeps the text', (await texts.locator('.mx-diagram__text-editor').count()) === 0 && (await textNode('Write').count()) === 1);

  // A run through a flow: the connections it takes are running, then done; the one a decision leaves is skipped.
  await page.goto(base + 'diagram/flow', { waitUntil: 'load' });
  const run = page.locator('section[aria-labelledby="run"] .docs-example');
  await run.scrollIntoViewIfNeeded();
  await run.getByRole('button', { name: 'Run' }).click();
  await settle(() => !!document.querySelector('section[aria-labelledby="run"] .mx-diagram__edge[data-status="running"]'));
  check('a connection the run goes along is running, its line moving', (await run.locator('.mx-diagram__edge[data-status="running"] .mx-diagram__edge-line').evaluate((el) => getComputedStyle(el).animationName).catch(() => '')) === 'mx-diagram-flow');
  await settle(() => !document.querySelector('section[aria-labelledby="run"] .mx-diagram__edge:is([data-status="running"], [data-status="waiting"])'));
  const statuses = await run.locator('.mx-diagram__edge').evaluateAll((lines) => lines.map((g) => g.getAttribute('data-status')));
  check('when the run ends, every connection is done or skipped', statuses.length > 0 && statuses.every((s) => s === 'done' || s === 'skipped') && statuses.includes('skipped'), statuses.join(', '));
  await run.getByRole('button', { name: 'Clear the statuses' }).click();
  check('clearing takes every status away', (await run.locator('.mx-diagram__edge[data-status]').count()) === 0);
}
