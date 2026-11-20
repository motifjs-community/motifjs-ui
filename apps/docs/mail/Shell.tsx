import { Component, FromService, RouterView, reactive, useNavigation, type ComponentBase } from '@motifx/core';
import {
    AppMenu,
    Avatar,
    Badge,
    Button,
    DropDown,
    MxForm,
    ProgressBar,
    RadioGroup,
    RibbonMenu,
    ShortcutEditor,
    Stack,
    Switch,
    TextBox,
    messageBox,
    toast,
    type RibbonCommand,
    type RibbonTab
} from '@motifx-community/ui';
import { AppSettings, DESIGN_LANGUAGES } from './AppSettings';
import { ME } from './data/sample-people';
import {
    AttachIcon,
    CalendarIcon,
    HelpIcon,
    ImportantIcon,
    KeyboardIcon,
    MailIcon,
    MoonIcon,
    PeopleIcon,
    SunIcon,
    SyncIcon,
    TasksIcon,
    glyphIcon
} from './icons';
import { MailModel } from './model/MailModel';
import { TaskModel } from './model/TaskModel';
import { ComposeDesk } from './parts/ComposeDesk';
import { SCREENS, type ScreenKey } from './routes';
import { ShellModel } from './ShellModel';

const ICONS: Record<ScreenKey, () => ComponentBase> = {
    mail: MailIcon,
    calendar: CalendarIcon,
    people: PeopleIcon,
    tasks: TasksIcon
};

const SIGNATURES: Record<string, string> = {
    full: '\n\nBest regards,\nAda Yılmaz\nProduct designer, Studio\n+90 212 555 01 00',
    short: '\n\nThanks,\nAda'
};

/**
 * The frame of the app: the title bar with the search, the ribbon (its tabs come from the screen shown, the Help tab
 * and the Message tab of the window being written from here), the rail of the app's parts, the screen and the status
 * bar, where minimized messages wait.
 */
export class Shell extends Component<HTMLDivElement> {
    private readonly shell = FromService(ShellModel)!;
    private readonly settings = FromService(AppSettings)!;
    private readonly mail = FromService(MailModel)!;
    private readonly tasks = FromService(TaskModel)!;
    private readonly desk = FromService(ComposeDesk)!;
    private readonly nav = useNavigation();
    private readonly state = reactive({ menu: false, autoReply: false });
    private readonly helpTab: RibbonTab = this.makeHelpTab();
    private readonly messageTab: RibbonTab = this.makeMessageTab();
    private readonly quick: RibbonCommand[] = [
        { key: 'sync', text: 'Send / Receive', icon: SyncIcon, hint: 'Send and receive mail (F9)', click: () => this.sync() },
        { key: 'undo', text: 'Undo', glyph: 'undo', hint: () => (this.shell.state.undoText ? `Undo: ${this.shell.state.undoText}` : 'Nothing to undo'), enabled: () => !!this.shell.state.undoText, click: () => this.shell.undo() }
    ];

    constructor() {
        super('div');
        this.motif.setDisposable(() => this.mail.stop());
    }

    override onConfigured(): void {
        this.class.add('ml');
    }

    get tabs(): readonly RibbonTab[] {
        return [...(this.shell.screen.value?.tabs ?? []), this.helpTab, this.messageTab];
    }

    sync(): void {
        const m = this.mail.receive();
        if (!m) {
            toast.success('All folders are up to date.', { title: 'Send / Receive' });
            return;
        }
        toast.info(m.subject, { title: `New message from ${m.from.name}`, action: { text: 'Open', click: () => this.desk.showMessage(m) } });
    }

    makeHelpTab(): RibbonTab {
        return {
            key: 'help',
            text: 'He&lp',
            groups: [
                {
                    key: 'help',
                    text: 'Help',
                    commands: [
                        { key: 'shortcuts', text: 'Keyboard shortcuts', icon: KeyboardIcon, size: 'large', hint: 'See and change the keys of the commands', click: () => this.showShortcuts() },
                        { key: 'docs', text: 'Ribbon documentation', icon: HelpIcon, size: 'large', click: () => window.open('/ribbonmenu', '_blank', 'noopener') },
                        { key: 'about', text: 'About this app', glyph: 'info', size: 'large', click: () => this.about() }
                    ]
                }
            ]
        };
    }

    /** The tab of the message being written, shown while a message window is open; it works on the last one used. */
    makeMessageTab(): RibbonTab {
        const desk = this.desk;
        const active = () => desk.active;
        return {
            key: 'message',
            text: '&Message',
            context: 'Compose',
            visible: () => desk.state.open > 0,
            groups: [
                {
                    key: 'message-send',
                    text: 'Send',
                    collapsible: false,
                    commands: [
                        { key: 'message-send', text: 'Send', glyph: 'send', size: 'large', click: () => active() && desk.send(active()!) },
                        { key: 'message-discard', text: 'Discard', glyph: 'trash', click: () => active() && desk.discard(active()!) },
                        { key: 'message-save', text: 'Save draft', glyph: 'save', click: () => active() && desk.save(active()!) }
                    ]
                },
                {
                    key: 'message-include',
                    text: 'Include',
                    commands: [
                        { key: 'message-attach', text: 'Attach file', icon: AttachIcon, size: 'large', click: () => active()?.attach() },
                        {
                            key: 'message-signature',
                            text: 'Signature',
                            glyph: 'pencil',
                            type: 'menu',
                            menu: [
                                { text: 'Full signature', click: () => this.sign('full') },
                                { text: 'Short signature', click: () => this.sign('short') }
                            ]
                        }
                    ]
                },
                {
                    key: 'message-tags',
                    text: 'Tags',
                    commands: [
                        {
                            key: 'message-high',
                            text: 'High importance',
                            icon: ImportantIcon,
                            type: 'toggle',
                            pressed: () => active()?.draft.importance === 'high',
                            click: () => this.importance('high')
                        },
                        {
                            key: 'message-low',
                            text: 'Low importance',
                            glyph: 'chevron-down',
                            type: 'toggle',
                            pressed: () => active()?.draft.importance === 'low',
                            click: () => this.importance('low')
                        }
                    ]
                },
                {
                    key: 'message-show',
                    text: 'Show',
                    commands: [{ key: 'message-cc', text: 'Cc line', glyph: 'columns', type: 'toggle', pressed: () => !!active()?.view.cc, click: () => active()?.toggleCc() }]
                }
            ]
        };
    }

    sign(kind: string): void {
        const w = this.desk.active;
        if (!w) return;
        w.draft.body = `${w.draft.body.replace(/\s+$/, '')}${SIGNATURES[kind]}`;
        w.form.activate();
    }

    importance(level: 'high' | 'low'): void {
        const d = this.desk.active?.draft;
        if (d) d.importance = d.importance === level ? 'normal' : level;
    }

    showShortcuts(): void {
        const form = new MxForm({
            title: 'Keyboard shortcuts',
            icon: KeyboardIcon,
            width: '40rem',
            content: (
                <div class="ml-shortcuts">
                    <p>The keys of the screen shown and of the whole app. Choose a command to give it other keys; they are kept while the page is open.</p>
                    <ShortcutEditor label="Shortcuts" grouped searchEnabled resetAllEnabled height="22rem" />
                </div>
            )
        });
        void form.showDialog(this);
    }

    about(): void {
        void messageBox({
            title: 'About this app',
            text: 'A mail, calendar, people and tasks app built with @motifx-community/ui as one MotifJS application: a model per part of the app in DI, the router for the parts, and the ribbon, the scheduler, the tree, the lists, the grid and the windows of the kit. Every message, event and contact is made up.',
            tone: 'info'
        });
    }

    menuItems() {
        const s = this.settings;
        const mail = this.mail;
        return [
            {
                key: 'info',
                text: '&Info',
                glyph: 'info',
                page: () => (
                    <div class="ml-file-page">
                        <h2>Account</h2>
                        <Stack orientation="horizontal" align="center" gap="md">
                            <Avatar name={ME.name} size="xl" status="online" />
                            <div>
                                <strong>{ME.name}</strong>
                                <div class="ml-quiet">{ME.email}</div>
                                <div class="ml-quiet">Product designer, Studio</div>
                            </div>
                        </Stack>
                        <h3>Mailbox</h3>
                        <ProgressBar label="Storage used" value={38} showValue />
                        <p class="ml-quiet">{() => `${mail.messages.length} messages in ${mail.folders.length} folders.`}</p>
                        <h3>Automatic replies</h3>
                        <Switch label="Send automatic replies while I am away" x-model={() => this.state.autoReply} />
                    </div>
                )
            },
            {
                key: 'options',
                text: '&Options',
                glyph: 'pencil',
                page: () => (
                    <div class="ml-file-page">
                        <h2>Options</h2>
                        <RadioGroup
                            label="Theme"
                            orientation="horizontal"
                            items={[
                                { value: 'light', text: 'Light' },
                                { value: 'dark', text: 'Dark' },
                                { value: 'system', text: 'System' }
                            ]}
                            itemText="text"
                            itemValue="value"
                            x-model={() => s.theme}
                        />
                        <DropDown
                            label="Design language"
                            items={DESIGN_LANGUAGES}
                            textField="text"
                            valueField="id"
                            x-model={() => s.designLanguage}
                            style="max-inline-size: 20rem"
                        />
                        <Switch label="Compact density" x-model={() => s.compact} />
                        <RadioGroup
                            label="Reading pane"
                            orientation="horizontal"
                            items={[
                                { value: 'right', text: 'On the right' },
                                { value: 'bottom', text: 'At the bottom' },
                                { value: 'off', text: 'Off' }
                            ]}
                            itemText="text"
                            itemValue="value"
                            x-model={() => mail.state.readingPane}
                        />
                    </div>
                )
            },
            { key: 'print', text: '&Print', glyph: 'file', click: () => window.print() },
            { key: 'docs', text: '&Documentation', glyph: 'info', href: '/ribbonmenu', target: '_blank', bottom: true },
            { key: 'about', text: '&About', glyph: 'info', bottom: true, click: () => this.about() }
        ];
    }

    override view() {
        const shell = this.shell;
        const settings = this.settings;
        const inboxFolder = this.mail.folderOf('inbox');
        const myDay = this.tasks.listOf('myday');
        const inbox = () => inboxFolder?.unread ?? 0;
        const today = () => myDay?.count ?? 0;
        const counts: Partial<Record<ScreenKey, () => number>> = { mail: inbox, tasks: today };
        return (
            <>
                <header class="ml-titlebar">
                    <span class="ml-logo" aria-hidden="true">
                        <MailIcon />
                    </span>
                    <span class="ml-appname">Mail</span>
                    <TextBox
                        class="ml-search"
                        type="search"
                        label={() => shell.screen.value?.searchHint ?? 'Search'}
                        labelMode="hidden"
                        placeholder={() => shell.screen.value?.searchHint ?? 'Search'}
                        icon={glyphIcon('search')}
                        clearButton
                        size="sm"
                        x-model={() => shell.query}
                    />
                    <span class="ml-titlebar-end">
                        <Button
                            variant="ghost"
                            size="sm"
                            icon={() => (settings.state.theme === 'dark' ? <SunIcon /> : <MoonIcon />)}
                            hint={() => (settings.state.theme === 'dark' ? 'Light theme' : 'Dark theme')}
                            onclick={() => (settings.theme = settings.state.theme === 'dark' ? 'light' : 'dark')}
                        />
                        <Avatar name={ME.name} size="sm" status="online" label={`${ME.name}, available`} />
                    </span>
                </header>
                <nav class="ml-rail" aria-label="Parts of the app">
                    {SCREENS.map(screen => {
                        const Icon = ICONS[screen.key];
                        const count = counts[screen.key];
                        return (
                            <a key={screen.key} class="ml-rail-item" href={`#${screen.path}`} title={screen.label} aria-current={() => (this.nav.meta.screen === screen.key ? 'page' : false)}>
                                <Icon />
                                <span class="ml-hidden">{screen.label}</span>
                                {count ? <Badge count={count} position="top-end" label={screen.key === 'mail' ? 'unread messages' : 'tasks for today'} /> : null}
                            </a>
                        );
                    })}
                </nav>
                <RibbonMenu
                    class="ml-ribbon"
                    label="Commands"
                    items={() => this.tabs}
                    x-model={() => shell.state.tab}
                    appButton="&File"
                    onAppButton={() => (this.state.menu = true)}
                    quickCommands={this.quick}
                />
                <main class="ml-screen">
                    <RouterView />
                </main>
                <footer class="ml-status">
                    <span class="ml-status-text" role="status">
                        {() => shell.screen.value?.status() ?? ''}
                    </span>
                    <Stack class="ml-dock" orientation="horizontal" gap="xs" align="center" role="group" aria-label="Minimized messages" ref={(c: Stack) => (this.desk.dock = c)} />
                    <span class="ml-status-end">Connected</span>
                </footer>
                <div class="ml-windows" ref={(c: Component<HTMLDivElement>) => (this.desk.host = c)} />
                <AppMenu label="File" x-model={() => this.state.menu} items={this.menuItems()} />
            </>
        );
    }
}
