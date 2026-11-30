/**
 * Real-browser check of HtmlEditor on its page: typing and the HTML it writes at once, a mark by its keys, a list
 * from the toolbar and its undo, a link through its dialog, a paste that keeps only what it can show, and an input
 * method's composition read once, where it was written.
 */
export default async function ({ page, base, check }) {
  await page.goto(base + 'htmleditor', { waitUntil: 'load' });
  const ways = page.locator('section[aria-labelledby="ways"]');
  const surface = ways.locator('.mx-html-editor__surface').first();
  await surface.waitFor({ timeout: 10000 });
  await ways.scrollIntoViewIfNeeded();
  const value = async () => (await ways.locator('.he-value output').textContent()) ?? '';
  const settle = () => page.waitForTimeout(120);

  await surface.click();
  await page.keyboard.press('Control+End');
  await page.keyboard.type(' Typed.');
  await settle();
  check('typing writes the HTML at once', (await value()) === '<p>MotifJS keeps the <strong>DOM</strong> it builds. Typed.</p>', await value());

  for (let i = 0; i < 6; i++) await page.keyboard.press('Shift+ArrowLeft');
  await page.keyboard.press('Control+B');
  await settle();
  check('Ctrl+B makes the selection bold', (await value()).endsWith('it builds. <strong>Typed.</strong></p>'), await value());

  await page.keyboard.press('End');
  await page.keyboard.press('Enter');
  await page.keyboard.type('item');
  await ways.getByRole('button', { name: 'Bulleted list' }).first().click();
  await settle();
  // Enter at the end of bold text goes on in bold, as typing on would.
  check('the toolbar makes the line a list item, and focus stays in the text', (await value()).endsWith('<ul><li><strong>item</strong></li></ul>') && (await surface.evaluate((el) => el === document.activeElement)), await value());
  await page.keyboard.press('Control+Z');
  await settle();
  check('undo takes the list back', (await value()).endsWith('<p><strong>item</strong></p>'), await value());

  await page.keyboard.press('Shift+Home');
  await page.keyboard.press('Control+K');
  const dialog = page.locator('.mx-html-editor__dialog[role="dialog"]');
  await dialog.waitFor({ timeout: 3000 }).catch(() => {});
  check('Ctrl+K opens the link dialog, named, with focus in it', (await dialog.getAttribute('aria-label')) === 'Link' && (await dialog.evaluate((el) => el.contains(document.activeElement))), '');
  await page.keyboard.type('https://example.com');
  await page.keyboard.press('Enter');
  await settle();
  check('the dialog links the selected text', (await value()).endsWith('<p><a href="https://example.com"><strong>item</strong></a></p>'), await value());
  check('focus is back in the text after the dialog', await surface.evaluate((el) => el === document.activeElement), '');

  await page.keyboard.press('Control+End');
  await surface.evaluate((el) => {
    const data = new DataTransfer();
    data.setData('text/html', '<p>safe <img src="x" onerror="window.__pwned = 1"><script>window.__pwned = 2</script><a href="javascript:window.__pwned = 3">bad</a></p>');
    el.dispatchEvent(new ClipboardEvent('paste', { clipboardData: data, bubbles: true, cancelable: true }));
  });
  await settle();
  const pasted = await value();
  check('a paste keeps text and the image, never a script, an event attribute or a javascript: address', pasted.includes('safe <img src="x" alt="">bad') && !/script|onerror|javascript:/.test(pasted) && !(await page.evaluate(() => window.__pwned)), pasted);

  // An input method writes into the page itself; its text is read once, where it composed.
  await page.keyboard.press('Control+End');
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Input.imeSetComposition', { text: 'に', selectionStart: 1, selectionEnd: 1 });
  await cdp.send('Input.imeSetComposition', { text: 'にほ', selectionStart: 2, selectionEnd: 2 });
  await cdp.send('Input.insertText', { text: '日本' });
  await page.waitForTimeout(250);
  const composed = await value();
  check('a composition goes in once, as committed', composed.endsWith('bad日本</p>') && composed.split('日本').length === 2 && !composed.includes('に'), composed);
  await page.keyboard.type('!');
  await settle();
  check('typing goes on after the composition', (await value()).endsWith('bad日本!</p>'), await value());
}
