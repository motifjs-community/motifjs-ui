import type { Category } from '../model/category';
import type { MailAddress } from '../model/mail-address';
import type { MailFolder } from '../model/mail-folder';
import type { MailMessage } from '../model/mail-message';
import { ME } from './sample-people';

export const CATEGORIES: Category[] = [
    { key: 'project', name: 'Project', tone: 'accent' },
    { key: 'urgent', name: 'Urgent', tone: 'danger' },
    { key: 'finance', name: 'Finance', tone: 'caution' },
    { key: 'travel', name: 'Travel', tone: 'info' },
    { key: 'personal', name: 'Personal', tone: 'success' },
    { key: 'later', name: 'Read later', tone: 'standard' }
];

const folder = (id: string, name: string, kind: MailFolder['kind'], parent: string | null = null): MailFolder => ({ id, name, kind, parent, unread: 0, total: 0 });

export function sampleFolders(): MailFolder[] {
    return [
        folder('inbox', 'Inbox', 'inbox'),
        folder('website', 'Website relaunch', 'custom', 'inbox'),
        folder('clients', 'Clients', 'custom', 'inbox'),
        folder('drafts', 'Drafts', 'drafts'),
        folder('sent', 'Sent items', 'sent'),
        folder('archive', 'Archive', 'archive'),
        folder('newsletters', 'Newsletters', 'custom'),
        folder('junk', 'Junk email', 'junk'),
        folder('deleted', 'Deleted items', 'deleted')
    ];
}

const MERT = { name: 'Mert Kaya', email: 'mert.kaya@example.com' };
const LENA = { name: 'Lena Fischer', email: 'lena.fischer@example.com' };
const JONAS = { name: 'Jonas Weber', email: 'jonas.weber@example.com' };
const HANA = { name: 'Hana Sato', email: 'hana.sato@example.com' };
const SOFIA = { name: 'Sofia Romano', email: 'sofia.romano@example.com' };
const PRIYA = { name: 'Priya Raman', email: 'priya.raman@example.com' };
const DANIEL = { name: 'Daniel Okafor', email: 'daniel.okafor@example.com' };
const ELIF = { name: 'Elif Demir', email: 'elif.demir@example.com' };
const OMAR = { name: 'Omar Haddad', email: 'omar.haddad@example.com' };
const NOAH = { name: 'Noah Bennett', email: 'noah.bennett@example.org' };
const LUCAS = { name: 'Lucas Martin', email: 'lucas.martin@example.org' };
const MAYA = { name: 'Maya Cohen', email: 'maya.cohen@example.net' };
const ZEYNEP = { name: 'Zeynep Arslan', email: 'zeynep.arslan@example.net' };
const CAN = { name: 'Can Yılmaz', email: 'can.yilmaz@example.net' };
const WEEKLY = { name: 'Interface Weekly', email: 'digest@weekly.example.com' };
const TRAVEL = { name: 'Rail bookings', email: 'tickets@rail.example.com' };
const PRIZE = { name: 'Prize Desk', email: 'winner@prize.example.net' };

/** A day and a time, counted back from today. */
function at(daysAgo: number, hour: number, minute: number): Date {
    const d = new Date();
    d.setDate(d.getDate() - daysAgo);
    d.setHours(hour, minute, 0, 0);
    return d;
}

let nextId = 1;

const message = (folder: string, from: MailAddress, subject: string, received: Date, body: string, extra: Partial<MailMessage> = {}): MailMessage => ({
    id: nextId++,
    folder,
    from,
    to: [ME],
    cc: [],
    subject,
    body,
    received,
    read: true,
    flagged: false,
    pinned: false,
    importance: 'normal',
    categories: [],
    attachments: [],
    ...extra
});

/** A few weeks of mail: a website project, a client, the budget, travel, newsletters and friends. */
export function sampleMessages(): MailMessage[] {
    nextId = 1;
    const now = new Date();
    const earlier = (minutes: number) => new Date(now.getTime() - minutes * 60_000);
    return [
        message('inbox', MERT, 'Release plan for the new website', earlier(12), `Hi Ada,

Here is the plan we agreed on this morning:

1. **Content freeze** on Thursday
2. Final design review with Hana on Friday
3. Go live on Monday at 10:00

Can you confirm the navigation labels by Wednesday? Jonas needs them for the last round of tests.

Thanks,
Mert`, { read: false, flagged: true, categories: ['project'], cc: [JONAS, LENA], attachments: [{ name: 'release-plan.pdf', size: 184_320 }] }),
        message('inbox', NOAH, 'Feedback on the product pages', earlier(47), `Hello Ada,

The team looked at the product pages yesterday. Overall we love the direction. A few notes:

- The size guide should open next to the photos, not under them.
- Could the "Add to cart" button stay visible while scrolling on phones?
- The colour names should match the ones in our catalogue.

Happy to walk you through it on a call.

Best,
Noah`, { read: false, importance: 'high', categories: ['project'] }),
        message('inbox', HANA, 'Icons for the dashboard', earlier(95), `Ada, I finished the icon set for the dashboard. Twenty-four icons, each on a 24 px grid, in outline and filled.

They are in the shared folder. Tell me which ones need another pass.

Hana`, { read: false, attachments: [{ name: 'dashboard-icons.zip', size: 2_457_600 }, { name: 'preview.png', size: 512_000 }] }),
        message('inbox', DANIEL, 'Q3 budget: two lines to check', earlier(160), `Hi Ada,

Before I close the quarter, two lines need your eyes:

| Line | Planned | Spent |
| --- | --- | --- |
| User research | 12 000 | 14 300 |
| Stock photos | 3 000 | 1 150 |

Could you tell me by Friday whether the research overspend moves to next quarter?

Daniel`, { read: true, categories: ['finance'], importance: 'high' }),
        message('inbox', ELIF, 'Team offsite: pick a date', at(1, 16, 20), `Hi everyone,

We are planning the autumn offsite. Please vote for the dates that work for you in the poll by the end of the week.

Elif`, { read: true, to: [ME, MERT, LENA, HANA, JONAS] }),
        message('inbox', ZEYNEP, 'Saturday?', at(1, 21, 5), `Ada! Are you still up for the market on Saturday morning? Can said he would come too. Let me know and I will book a table for lunch.

Z.`, { read: false, categories: ['personal'] }),
        message('inbox', OMAR, 'Your laptop is ready for pickup', at(2, 9, 40), `Hi Ada,

Your new laptop is set up. You can pick it up from the IT desk on the third floor between 9:00 and 17:00.

Please bring the old one with you.

Omar, IT support`, { read: true }),
        message('inbox', LENA, 'Re: Roadmap for next quarter', at(2, 14, 15), `Thanks Ada, that works for me.

I moved the search improvements to the first month and kept the account pages for the second. The roadmap is updated.

Lena`, { read: true, categories: ['project'] }),
        message('inbox', PRIYA, 'Checkout funnel numbers', at(3, 11, 30), `Hi Ada,

Here are the checkout numbers for last month:

- Visits to cart: **18 400**
- Started checkout: **9 120**
- Paid: **6 080**

Most people leave at the shipping step. I would look at the delivery options first.

Priya`, { read: true, flagged: true, attachments: [{ name: 'funnel.xlsx', size: 88_064 }] }),
        message('inbox', TRAVEL, 'Your tickets to Berlin', at(4, 8, 2), `Your booking is confirmed.

**Outward:** Monday, 07:45, coach 12, seat 64
**Return:** Wednesday, 18:10, coach 9, seat 21

Show the attached ticket on your phone when asked.`, { read: true, categories: ['travel'], attachments: [{ name: 'ticket.pdf', size: 96_256 }] }),
        message('inbox', SOFIA, 'Launch announcement draft', at(5, 15, 45), `Hi Ada,

I drafted the announcement for the launch. I would love a designer's eye on the hero image before it goes out.

Sofia`, { read: true, categories: ['later'] }),
        message('inbox', CAN, 'Mom’s birthday present', at(6, 19, 30), `Hey sis, shall we get her the pottery class she talked about? I can book it if you send me half.

Can`, { read: true, categories: ['personal'] }),
        message('inbox', MAYA, 'Contract for the next phase', at(8, 10, 10), `Dear Ada,

Please find the contract for the next phase attached. Let me know if anything should change before we send it for signatures.

Kind regards,
Maya Cohen`, { read: true, attachments: [{ name: 'contract-phase-2.pdf', size: 342_016 }] }),
        message('inbox', MERT, 'Welcome Jonas to the team', at(12, 9, 0), `Everyone, please welcome Jonas, who joins the website team as a front-end developer this week.`, { read: true, to: [ME, LENA, HANA, SOFIA, PRIYA] }),

        message('website', JONAS, 'Navigation labels: test results', earlier(240), `Hi Ada,

I tested the new navigation with five people. Four of them found the size guide on the first try, one looked for it under "Help".

Jonas`, { read: false, categories: ['project'] }),
        message('website', HANA, 'Final homepage mockups', at(1, 11, 25), `The last version of the homepage is in the shared folder: light and dark, phone and desktop.

Hana`, { read: true, categories: ['project'], attachments: [{ name: 'homepage-light.png', size: 1_048_576 }, { name: 'homepage-dark.png', size: 1_101_004 }] }),
        message('website', MERT, 'Staging is up', at(3, 17, 50), `The staging site is up at the usual address. Sign in with your studio account.`, { read: true }),

        message('clients', LUCAS, 'Order of sample prints', at(2, 10, 5), `Hello Ada,

We would like twenty sample prints of the new catalogue before the end of the month. Can the studio handle it?

Lucas`, { read: false }),
        message('clients', NOAH, 'Kick-off notes', at(10, 13, 0), `Thanks for a great kick-off. My notes are below so we start from the same page.`, { read: true }),

        message('drafts', ME, 'Notes for the design review', at(1, 18, 40), `- Hero image: try the warmer photo
- Footer: fewer links
- `, { to: [HANA] }),

        message('sent', ME, 'Re: Roadmap for next quarter', at(2, 13, 50), `Hi Lena,

Could we move the search improvements earlier? They help with the checkout problem Priya found.

Ada`, { to: [LENA] }),
        message('sent', ME, 'Interview questions', at(4, 16, 0), `Hi Jonas, here are the questions for the user interviews. Add yours at the end.`, { to: [JONAS] }),

        message('archive', DANIEL, 'Q2 budget closed', at(30, 9, 15), `Q2 is closed. Thanks for sending everything on time.`, { categories: ['finance'] }),
        message('archive', ELIF, 'Holiday calendar', at(40, 12, 0), `The holiday calendar for next year is now in the shared calendars.`, {}),

        message('newsletters', WEEKLY, 'This week: motion that helps', earlier(300), `## This week

- When motion helps people follow a change, and when it gets in the way
- Five forms that ask less
- A short history of the toolbar`, { read: false, categories: ['later'] }),
        message('newsletters', WEEKLY, 'This week: colour for charts', at(7, 7, 0), `## This week

- Picking colours for charts that everyone can tell apart
- Dark themes without grey mud`, { read: true }),

        message('junk', PRIZE, 'You have won a cruise!!!', at(1, 3, 12), `Click here to claim your prize before midnight.`, { read: false }),

        message('deleted', SOFIA, 'Old banner sizes', at(15, 14, 0), `Never mind, we will not use these sizes.`, {})
    ];
}

/** The answers that arrive a little after a message is sent to someone, so the inbox stays alive. */
export const REPLIES: Record<string, string> = {
    'mert.kaya@example.com': 'Thanks Ada, noted. I will update the plan and share it with the team.',
    'lena.fischer@example.com': 'Great, thank you! Let us go through it in our next one-to-one.',
    'hana.sato@example.com': 'Got it, I will send a new version this afternoon.',
    'noah.bennett@example.org': 'Thank you for the quick answer. That works for us.'
};
