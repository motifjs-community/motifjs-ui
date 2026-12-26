/** Real-browser checks of the ChatComposer page: on its own it sends, stops and queues, and its tools suggest and send. */
export default async function ({ page, base, check }) {
  await page.goto(base + 'chatcomposer', { waitUntil: 'load' });
  const usage = page.locator('section[aria-labelledby="usage"]');
  const box = usage.getByRole('textbox', { name: 'Ask about this page' });
  await box.waitFor();
  check('the box is named by its placeholder', (await box.count()) === 1);

  await box.fill('First');
  await box.press('Enter');
  await page.waitForTimeout(100);
  const composer = usage.locator('.mx-chat-composer');
  check('sending empties the box and makes it busy', (await box.inputValue()) === '' && (await composer.getAttribute('data-busy')) !== null);
  check('…the button stops', (await usage.getByRole('button', { name: 'Stop' }).count()) === 1);
  check('…and the box keeps its name while its hint says it queues', (await usage.getByRole('textbox', { name: 'Ask about this page' }).count()) === 1 && (await box.getAttribute('placeholder')) === 'Queue another message…');
  await box.fill('Second');
  await box.press('Enter');
  await page.waitForTimeout(100);
  check('what is sent while busy is queued by the app', (await usage.locator('output').textContent()).includes('1 waiting'));
  await box.press('Escape');
  await page.waitForTimeout(100);
  check('Escape stops', (await usage.locator('output').textContent()) === 'Stopped' && (await composer.getAttribute('data-busy')) === null);

  const tools = page.locator('section[aria-labelledby="tools"]');
  const area = tools.getByRole('textbox');
  await area.click();
  await area.pressSequentially('/');
  await page.waitForTimeout(200);
  check('/ lists the commands', (await page.locator('.mx-chat-composer__popup [role="option"]').count()) === 2);
  await page.keyboard.press('Escape');
  await area.fill('');
  await area.pressSequentially('See @ord');
  // The app answers the mention after a short wait.
  await page.waitForTimeout(600);
  check('@ asks the app, and its answer is listed', (await page.locator('.mx-chat-composer__popup [role="option"]').count()) === 2);
  await page.keyboard.press('Enter');
  check('Enter puts the active suggestion in the text', (await area.inputValue()) === 'See @src/orders.ts ');
  await area.press('Shift+Tab');
  await area.press('Enter');
  await page.waitForTimeout(100);
  const sent = await tools.locator('output').textContent();
  check('the message carries the context item and the mode Shift+Tab went to', sent.includes('context: orders.ts') && sent.includes('· auto,'), sent);
  check('the context meter grows and says how full it is', (await tools.locator('[role="meter"]').getAttribute('aria-valuenow')) === '35');
}
