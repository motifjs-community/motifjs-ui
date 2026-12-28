/** Real-browser checks of the mail app: its docs page, the ribbon of each part, writing and sending, undo, flags that become tasks, the calendar, contacts and tasks. */
export default async function ({ page, base, check, axeSource }) {
    // The sample calendar is laid around today's week: the check runs on one Wednesday in the middle of a month (on
    // the last Monday of one, the month shows Yoga only on two crowded days, inside "+N more").
    await page.clock.setFixedTime(new Date(2026, 10, 18, 10, 30));
    const app = base + 'mail/';
    const open = async (screen = '') => {
        await page.goto(`${app}#/${screen}`, { waitUntil: 'load' });
        await page.locator('.ml-screen > *').first().waitFor();
        await page.waitForTimeout(700);
    };
    const axe = async where => {
        await page.addScriptTag({ content: axeSource });
        const issues = await page.evaluate(async () => (await window.axe.run('.ml')).violations.map(v => `${v.id}: ${v.nodes.length} ${v.nodes[0]?.target}`));
        check(`mail ${where}: axe clean`, issues.length === 0, issues.join(', '));
    };
    const ribbon = page.locator('.ml-ribbon');
    const command = name => ribbon.getByRole('button', { name, exact: true }).first();
    const tab = name => page.getByRole('tab', { name, exact: true });
    await page.setViewportSize({ width: 1440, height: 900 });

    // The docs page: the screenshot and the link open the application in a new tab.
    await page.goto(base + 'showcase/mail', { waitUntil: 'load' });
    const shot = page.locator('.showcase-shot img');
    await shot.waitFor();
    check('docs: the screenshot of the application is shown', await shot.evaluate(img => img.complete && img.naturalWidth > 0));
    const links = await page.locator('a.showcase-shot, a.showcase-open').evaluateAll(list => list.map(a => `${a.getAttribute('href')} ${a.target}`));
    check('docs: the screenshot and the link open the application in a new tab', links.length === 2 && links.every(l => l === '/mail/ _blank'), links.join(', '));

    // Mail: the folders, the list and the reading pane; the ribbon has the mail's tabs.
    await open();
    check('mail: the ribbon shows the tabs of the mail', (await tab('Folder').count()) === 1 && (await tab('Message').isVisible()) === false);
    check('mail: the inbox is listed with its unread count', (await page.locator('.ml-folder', { hasText: 'Inbox' }).locator('.ml-folder-count').textContent()) === '4');
    const subject = await page.locator('.ml-message-subject').textContent();
    check('mail: the first message is shown in the reading pane', subject === 'Release plan for the new website', subject);
    await axe('mail');

    // A new message: its window and the Message tab of its context; sent, answered a little later.
    await command('New mail').click();
    const window = page.locator('.ml-compose-window');
    await window.waitFor();
    check('mail: New mail opens a message window and the Message tab', await tab('Message').isVisible());
    await window.locator('input').first().fill('lena');
    await page.waitForTimeout(300);
    await page.keyboard.press('Enter');
    await window.getByLabel('Subject').fill('Footer');
    await window.locator('textarea').fill('The sign-up stays in the footer.');
    await window.getByRole('button', { name: 'Send', exact: true }).click();
    await page.waitForTimeout(500);
    check('mail: Send closes the window and the Message tab', (await window.count()) === 0 && !(await tab('Message').isVisible()));
    await page.locator('.mx-toast', { hasText: 'New message from Lena Fischer' }).waitFor({ timeout: 10000 });
    check('mail: the answer arrives in the inbox', (await page.locator('.ml-row-subject', { hasText: 'Re: Footer' }).count()) === 1);
    await page.locator('.mx-toast').getByRole('button', { name: 'Close' }).first().click().catch(() => {});

    // Delete with Undo, from the keys.
    await page.locator('.ml-row', { hasText: 'Re: Footer' }).click();
    await page.keyboard.press('Delete');
    await page.waitForTimeout(300);
    check('mail: Delete takes the message out of the inbox', (await page.locator('.ml-row-subject', { hasText: 'Re: Footer' }).count()) === 0);
    await page.locator('.mx-toast').getByRole('button', { name: 'Undo' }).first().click();
    await page.waitForTimeout(300);
    check('mail: Undo puts it back', (await page.locator('.ml-row-subject', { hasText: 'Re: Footer' }).count()) === 1);

    // A flag on a message is a task in Flagged email.
    await page.locator('.ml-row', { hasText: 'Feedback on the product pages' }).click({ button: 'right' });
    await page.getByRole('menuitemcheckbox', { name: /Flag/ }).or(page.getByRole('menuitem', { name: /Flag/ })).first().click();
    await page.waitForTimeout(300);
    check('mail: the menu of the right button flags the message', (await page.locator('.ml-row', { hasText: 'Feedback on the product pages' }).locator('.ml-mark--flag:visible').count()) === 1);

    // Tasks: the flagged message is there; a task added with Enter.
    await open('tasks');
    check('tasks: the ribbon shows the tasks tabs', (await tab('Folder').count()) === 0 && (await command('New task').count()) === 1);
    await page.locator('.ml-nav-tree').getByText('Flagged email').click();
    await page.waitForTimeout(300);
    check('tasks: a flagged message is a task', (await page.locator('.ml-task-title', { hasText: 'Feedback on the product pages' }).count()) === 1);
    await page.locator('.ml-nav-tree').getByText('My day').click();
    await page.getByRole('textbox', { name: 'Add a task' }).fill('Book a room for the review');
    await page.keyboard.press('Enter');
    await page.waitForTimeout(300);
    check('tasks: Enter adds a task to My day', (await page.locator('.ml-task-title', { hasText: 'Book a room for the review' }).count()) === 1);
    await axe('tasks');

    // Calendar: the views from the ribbon, a calendar turned off.
    await open('calendar');
    await command('Month').click();
    await page.waitForTimeout(500);
    check('calendar: Month from the ribbon shows the month', (await page.locator('.mx-scheduler [data-view="month"], .mx-scheduler[data-view="month"]').count()) > 0 || (await ribbon.getByRole('button', { name: 'Month', exact: true }).first().getAttribute('aria-pressed')) === 'true');
    const yoga = () => page.locator('.mx-scheduler').getByText('Yoga').count();
    const before = await yoga();
    await page.locator('.ml-calendar-list').getByText('Personal').click();
    await page.waitForTimeout(400);
    check('calendar: turning a calendar off hides its events', before > 0 && (await yoga()) === 0, `${before} → ${await yoga()}`);
    await axe('calendar');

    // People: the grid and the card of the contact chosen.
    await open('people');
    await page.locator('.ml-people-grid').getByText('Mert Kaya').click();
    await page.waitForTimeout(300);
    check('people: the card shows the contact chosen', (await page.locator('.ml-card-name').textContent()) === 'Mert Kaya');
    await axe('people');

    // The theme from the View tab.
    await tab('View').click();
    await command('Dark').click();
    await page.waitForTimeout(300);
    check('view: the theme changes from the ribbon', (await page.evaluate(() => document.documentElement.dataset.theme)) === 'dark');
    await command('Light').click();
}
