import { tx } from '../../../app/texts';
import { ApiTable, Rich, Section } from '../../../shared/doc';
import shot from './mail-app.png';

const APP = '/mail/';
const ALT = 'The mail application: the ribbon with its Home tab, the folder pane, the inbox with messages grouped by date, and the selected message in the reading pane.';

const AREAS = [
    ['Mail', 'Folders with unread counts, messages grouped by date with their flags, attachments and categories, and a reading pane with a quick reply. New messages, replies and forwards open in windows that can be minimized to the status bar.'],
    ['Calendar', 'A month calendar for choosing dates, the list of calendars and the upcoming events in the side pane, and the scheduler with day, work week, week, month and agenda views.'],
    ['People', 'Contact lists, the contacts in a grid, and a contact card that lists the recent mail from the contact. Contacts are edited in a form window.'],
    ['Tasks', 'Smart lists that collect tasks by rule (My day, Important, Planned, Flagged email), custom lists, a box for adding tasks, and a details pane in which every field of the selected task can be edited.'],
];

const RIBBON = [
    ['Tabs per area', 'Each area provides its own tabs when it opens: Home, Folder and View in Mail, Home and View in the other areas. The Help tab is always available.'],
    ['Contextual tab', 'While a message is being written, the Message tab appears in the context color. Its commands (Send, Attach file, Signature, importance) apply to the most recently used message window.'],
    ['Quick commands', 'Send / Receive and Undo appear before the tabs, next to the File button, which opens the application menu.'],
    ['Galleries and content', 'Quick steps and design languages are galleries; the filter of the message list is a drop-down list hosted in the ribbon.'],
    ['Customization', 'Right-click a command to hide or move it, to add it to the quick commands, or to add it to the toolbar of the reading pane.'],
];

const PARTS = [
    ['Application', 'Each area has a model (`MailModel`, `CalendarModel`, `PeopleModel`, `TaskModel`) registered as a singleton service, so an area keeps its state when the user switches to another area and back. Flagging a message creates a task; completing the task clears the flag.'],
    ['Router', 'Each area is a route loaded on first use, inside a shell with the title bar, the navigation rail, the ribbon and the status bar. Hash-based addresses keep the application in a single folder of a static site.'],
    ['Commands', 'Each area registers its commands once with `commands.add`, together with their shortcut keys and limited to the area. The ribbon, the context menus and the toolbar refer to them by name, and Help lists their keys in a `ShortcutEditor`.'],
    ['Components', '`RibbonMenu`, `AppMenu`, `TreeView`, `ListBox`, `DataGrid`, `Scheduler`, `Calendar`, `SplitContainer`, `MxForm`, `FormLayout`, `TagBox`, `Toolbar`, `ContextMenu`, `Markdown`, `Avatar`, `Badge`, `Chip`, `DateBox`, `DropDown`, `ShortcutEditor` and `toast`.'],
];

/** The mail application: a screenshot and the link that opens it on a page of its own. */
export default function MailShowcasePage() {
    return (
        <>
            <p class="lead">
                <Rich text="A mail, calendar, people and tasks application built with the kit as a standalone MotifJS application. The ribbon shows the commands of the active area, the panes are resizable, and messages, events, contacts and tasks can be edited. All data is sample data." />
            </p>
            <a class="showcase-shot" href={APP} target="_blank" rel="noopener">
                <img src={shot} width="1600" height="960" alt={() => tx(ALT)} />
            </a>
            <p>
                <a class="showcase-open" href={APP} target="_blank" rel="noopener">
                    <Rich text="Open the mail application" />
                </a>
            </p>
            <Section anchor="areas" title="Areas">
                <ApiTable head={['Area', 'Content']} rows={AREAS} />
            </Section>
            <Section anchor="ribbon" title="The ribbon">
                <ApiTable head={['Feature', 'In the application']} rows={RIBBON} />
            </Section>
            <Section anchor="parts" title="How it is built">
                <ApiTable head={['Part', 'How']} rows={PARTS} />
            </Section>
        </>
    );
}
