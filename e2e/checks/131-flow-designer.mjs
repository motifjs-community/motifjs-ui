/**
 * Real-browser checks of the flow designers: the one of the guide page (a setting typed and undone, the names its
 * expressions are offered, a run, the definition), and the automations of FlowStudio (every demo runs to its end and
 * writes its emails, Properties shows what a step was given and gave, the definition goes out and comes in again, a step
 * that fails says why); axe in both themes.
 */
import { useTheme } from '../theme.mjs';

const violationsOf = (page, selector) =>
  page.evaluate(async (s) => (await window.axe.run(document.querySelector(s))).violations.map((v) => `${v.id}: ${v.nodes.slice(0, 2).map((n) => n.target.join(' ')).join(' | ')}`), selector);

export default async function ({ page, base, check, axeSource }) {
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));

  // The guide.
  await page.goto(base + 'diagram/designer', { waitUntil: 'load' });
  const designer = page.locator('.docs-designer');
  await designer.scrollIntoViewIfNeeded();
  await designer.locator('.mx-diagram__node[data-id="message1"]').waitFor({ timeout: 30000 });
  const node = (id) => designer.locator(`.mx-diagram__node[data-id="${id}"]`);
  const line = (id) => node(id).locator('.mx-diagram__card-subtitle').textContent();
  await node('discount1').click();
  const percent = designer.getByLabel('Percent');
  await percent.fill('25');
  check('flow designer: a setting shows on its card as it is typed', (await line('discount1')) === '25% off', await line('discount1'));
  await page.keyboard.press('Tab');
  await designer.locator('.mx-diagram').focus();
  await page.keyboard.press('Control+z');
  await page.waitForTimeout(200);
  check('flow designer: an undo puts it back on the card and in the form', (await line('discount1')) === '10% off' && (await percent.inputValue()) === '10', `${await line('discount1')} · ${await percent.inputValue()}`);

  const shown = designer.locator('.docs-designer-shown');
  await designer.getByRole('button', { name: 'Run', exact: true }).click();
  await page.waitForFunction(() => document.querySelector('.docs-designer-shown')?.textContent.includes('message1'), null, { timeout: 15000 });
  check('flow designer: a run works out every step', (await shown.textContent()).includes('2 orders, 180 in all.'), (await shown.textContent()).slice(-60));
  check('flow designer: the steps show that they are done', (await designer.locator('.mx-diagram__node[data-status="done"]').count()) === 3);
  await designer.getByRole('button', { name: 'Show the definition' }).click();
  const definition = JSON.parse(await shown.textContent());
  check('flow designer: the definition has the trees of the expressions and no places', definition.steps[1].settings.amount.root.kind === 'call' && !('x' in definition.steps[1]));
  for (const theme of ['light', 'dark']) {
    await useTheme(page, theme);
    await page.addScriptTag({ content: axeSource });
    const violations = await violationsOf(page, '.docs-designer');
    check(`flow designer: axe clean in ${theme}`, violations.length === 0, violations.join(' ;; '));
  }
  await useTheme(page, null);

  // The automations of FlowStudio.
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(base + 'flowstudio/', { waitUntil: 'load' });
  await page.evaluate(() => {
    for (const key of Object.keys(localStorage)) if (key.startsWith('flowstudio.')) localStorage.removeItem(key);
  });
  await page.reload({ waitUntil: 'load' });
  const tree = page.locator('[role="tree"]');
  await tree.getByText('Late order reminders', { exact: true }).waitFor({ timeout: 30000 });
  const ended = async (name) => {
    await page.waitForFunction((n) => [...document.querySelectorAll('.fs-output__line')].some((l) => l.textContent.includes(`${n} ended after`) || l.textContent.includes(`${n} failed at`)), name, { timeout: 40000 });
    await page.waitForTimeout(200);
  };
  const visible = (selector) => page.locator(selector).filter({ visible: true });
  const open = async (name) => {
    await tree.getByText(name, { exact: true }).dblclick();
    await visible('.fs-editor .mx-diagram__card').first().waitFor();
    await page.waitForTimeout(500);
  };
  const emails = {};
  for (const name of ['Late order reminders', 'Weekly sales summary', 'Shipment check']) {
    await open(name);
    const before = await page.locator('.fs-output__line').count();
    await page.keyboard.press('F5');
    await ended(name);
    const lines = (await page.locator('.fs-output__line').allTextContents()).slice(before);
    emails[name] = lines.filter((l) => l.includes('EmailTo ')).length;
    const statuses = await visible('.fs-editor .mx-diagram__node[data-status]').evaluateAll((nodes) => nodes.map((n) => n.dataset.status));
    check(`automations: ${name} runs to its end`, lines.some((l) => l.includes(`${name} ended after`)) && statuses.every((s) => s === 'done' || s === 'skipped'), statuses.join(','));
    check(`automations: ${name} writes its emails, filled in`, emails[name] > 0 && !lines.some((l) => /\{\{|undefined|\[object/.test(l)), `${emails[name]}`);
  }
  check('automations: an email for each late order, and for each order stuck', emails['Late order reminders'] === 3 && emails['Shipment check'] === 2, JSON.stringify(emails));

  await visible('.fs-editor .mx-diagram__node[data-id="email1"]').first().click();
  const values = await visible('.fs-run__value').allTextContents();
  check('automations: Properties shows what a step was given and what it gave', values.length === 2 && JSON.parse(values[0]).subject === 'Order 1003 is stuck in Ankara' && JSON.parse(values[1]).sent === true, values.join(' · ').slice(0, 120));
  for (const theme of ['light', 'dark']) {
    await useTheme(page, theme);
    await page.addScriptTag({ content: axeSource });
    const violations = [...(await violationsOf(page, '.fs-properties')), ...(await violationsOf(page, '.fs-output'))];
    check(`automations: axe clean on Properties and Output in ${theme}`, violations.length === 0, violations.join(' ;; '));
  }
  await useTheme(page, null);

  // The definition out, and in again.
  await page.locator('.mx-ribbon-menu [role="tab"]').last().click();
  const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Export definition' }).click()]);
  const path = await download.path();
  check('automations: the definition is a file named after the automation', download.suggestedFilename() === 'Shipment check.automation.json', download.suggestedFilename());
  // Chrome may not show a file chooser asked for right after a download (a plain page does the same, with the input
  // clicked in the key's handler): the key is pressed again then.
  let chooser = null;
  for (let tries = 0; !chooser && tries < 3; tries++) {
    [chooser] = await Promise.all([page.waitForEvent('filechooser', { timeout: 3000 }).catch(() => null), page.keyboard.press('Control+o')]);
  }
  await chooser.setFiles(path);
  await visible('.fs-editor .mx-diagram__card').first().waitFor();
  await page.waitForTimeout(800);
  const cards = await visible('.fs-editor .mx-diagram__card-title').allTextContents();
  check('automations: the definition comes in as an automation with no problem', cards.length === 8 && (await page.locator('.fs-status__problems').textContent()) === 'No problems', `${cards.length} · ${await page.locator('.fs-status__problems').textContent()}`);

  // A step that fails.
  await visible('.fs-editor .mx-diagram__node[data-id="email1"]').first().click();
  await page.locator('.fs-settings .mx-expression-editor textarea').nth(1).fill('{{ 10 / (index - 1) }}');
  await page.keyboard.press('Tab');
  await page.waitForTimeout(500);
  await page.keyboard.press('F5');
  await ended('Shipment check 2');
  const failed = await visible('.fs-editor .mx-diagram__node[data-status="error"]').evaluateAll((nodes) => nodes.map((n) => `${n.dataset.id}: ${n.getAttribute('aria-description')}`));
  check('automations: a step that fails says why, on its card and in Properties', failed.length === 1 && failed[0].includes('A division by zero') && (await visible('.fs-properties .fs-form-problem').textContent()).includes('A division by zero'), failed.join(' · '));

  check('flow designers: no page errors', errors.length === 0, errors.slice(0, 3).join(' | '));
}
