import { Component, FromService, untracked, type ComponentBase } from '@motifx/core';
import {
    DropDown,
    ListBox,
    Panel,
    SplitContainer,
    TreeView,
    attachContextMenu,
    commands,
    confirm,
    type MenuItem,
    type RibbonCommand,
    type RibbonTab
} from '@motifx-community/ui';
import { AppSettings } from '../AppSettings';
import {
    ArchiveIcon,
    DeletedIcon,
    DraftsIcon,
    FlagIcon,
    FolderIcon,
    ForwardIcon,
    InboxIcon,
    JunkIcon,
    MailIcon,
    MailOpenIcon,
    MoveIcon,
    NewEventIcon,
    NewFolderIcon,
    NewMailIcon,
    NewTaskIcon,
    PaneBottomIcon,
    PaneOffIcon,
    PaneRightIcon,
    PersonAddIcon,
    PreviewIcon,
    ReplyAllIcon,
    ReplyIcon,
    SentIcon,
    SidebarIcon,
    SortIcon,
    TagIcon,
    glyphIcon
} from '../icons';
import type { FolderKind } from '../model/folder-kind';
import { MailModel, type MailFilter, type MailSort, type ReadingPane as PanePlace } from '../model/MailModel';
import type { MailFolder } from '../model/mail-folder';
import type { MailMessage } from '../model/mail-message';
import { askText } from '../parts/ask-text';
import { ComposeDesk } from '../parts/ComposeDesk';
import { lookGroups } from '../parts/look-groups';
import { MessageRow } from '../parts/MessageRow';
import { ReadingPane } from '../parts/ReadingPane';
import { ME } from '../data/sample-people';
import { ShellModel } from '../ShellModel';

const FOLDER_ICONS: Record<FolderKind, () => ComponentBase> = {
    inbox: InboxIcon,
    drafts: DraftsIcon,
    sent: SentIcon,
    archive: ArchiveIcon,
    junk: JunkIcon,
    deleted: DeletedIcon,
    custom: FolderIcon
};

const FILTERS: { value: MailFilter; text: string }[] = [
    { value: 'all', text: 'All' },
    { value: 'unread', text: 'Unread' },
    { value: 'flagged', text: 'Flagged' },
    { value: 'attachments', text: 'Has files' }
];

const SORTS: { value: MailSort; text: string }[] = [
    { value: 'date', text: 'Date' },
    { value: 'from', text: 'From' },
    { value: 'subject', text: 'Subject' },
    { value: 'importance', text: 'Importance' }
];

const PANES: { value: PanePlace; text: string; icon: () => ComponentBase }[] = [
    { value: 'right', text: 'On the right', icon: PaneRightIcon },
    { value: 'bottom', text: 'At the bottom', icon: PaneBottomIcon },
    { value: 'off', text: 'Off', icon: PaneOffIcon }
];

/**
 * The mail: the folders, the messages of the folder chosen and the reading pane. Its commands are defined once, with
 * their keys, and named by the ribbon, the menus of the right button and the reading pane's toolbar; they live while
 * the screen does.
 */
export default class MailScreen extends Component<HTMLDivElement> {
    private readonly mail = FromService(MailModel)!;
    private readonly shell = FromService(ShellModel)!;
    private readonly desk = FromService(ComposeDesk)!;
    private readonly settings = FromService(AppSettings)!;
    private readonly rows = new Map<ComponentBase, MailMessage>();

    constructor() {
        super('div');
        this.addCommands();
        this.shell.show({
            tabs: this.tabs(),
            searchHint: 'Search mail',
            query: () => this.mail.state.query,
            search: text => (this.mail.state.query = text),
            status: () => this.status()
        });
    }

    override onConfigured(): void {
        this.class.add('ml-mail');
    }

    get chosen(): MailMessage[] {
        const m = this.mail.selected;
        return m ? [m] : [];
    }

    status(): string {
        const f = this.mail.folder;
        if (!f) return '';
        const shown = this.mail.list.length;
        const filtered = this.mail.state.query || this.mail.state.filter !== 'all';
        return filtered ? `${f.name}: ${shown} of ${f.total} shown` : `${f.name}: ${f.total} items, ${f.unread} unread`;
    }

    addCommands(): void {
        const m = this.mail;
        const has = () => !!m.selected;
        const sent = () => m.selected?.folder === 'sent' || m.selected?.folder === 'drafts';
        const add = (c: Parameters<typeof commands.add>[0]) => commands.add({ category: 'Mail', scope: this, ...c });
        add({ key: 'mail-new', text: '&New mail', icon: NewMailIcon, shortcut: 'Alt+N', run: () => this.desk.newMail() });
        add({ key: 'mail-reply', text: '&Reply', icon: ReplyIcon, shortcut: 'Alt+R', enabled: () => has() && !sent(), run: () => this.desk.reply(m.selected!, false) });
        add({ key: 'mail-reply-all', text: 'Reply &all', icon: ReplyAllIcon, shortcut: 'Alt+Shift+R', enabled: () => has() && !sent(), run: () => this.desk.reply(m.selected!, true) });
        add({ key: 'mail-forward', text: 'For&ward', icon: ForwardIcon, shortcut: 'Alt+Shift+F', enabled: has, run: () => this.desk.forward(m.selected!) });
        add({ key: 'mail-delete', text: '&Delete', icon: glyphIcon('trash'), shortcut: 'Delete', enabled: has, run: () => void this.remove(this.chosen) });
        add({ key: 'mail-archive', text: 'Arc&hive', icon: ArchiveIcon, shortcut: 'Backspace', enabled: () => has() && m.selected!.folder !== 'archive', run: () => this.moveTo(this.chosen, 'archive') });
        add({ key: 'mail-junk', text: 'Report &junk', icon: JunkIcon, enabled: () => has() && m.selected!.folder !== 'junk', run: () => this.moveTo(this.chosen, 'junk') });
        add({
            key: 'mail-read',
            text: () => (m.selected && !m.selected.read ? 'Mark as read' : 'Mark as unread'),
            icon: () => (m.selected && !m.selected.read ? MailOpenIcon() : MailIcon()),
            enabled: has,
            run: () => m.setRead(this.chosen, !m.selected!.read)
        });
        add({ key: 'mail-mark-read', text: 'Mark as read', icon: MailOpenIcon, shortcut: 'Alt+Q', enabled: has, run: () => m.setRead(this.chosen, true) });
        add({ key: 'mail-mark-unread', text: 'Mark as unread', icon: MailIcon, shortcut: 'Alt+U', enabled: has, run: () => m.setRead(this.chosen, false) });
        add({ key: 'mail-flag', text: '&Flag', icon: FlagIcon, shortcut: 'Insert', enabled: has, checked: () => !!m.selected?.flagged, run: () => m.setFlag(this.chosen, !m.selected!.flagged) });
        add({ key: 'mail-pin', text: '&Pin', icon: glyphIcon('pin'), enabled: has, checked: () => !!m.selected?.pinned, run: () => m.setPinned(this.chosen, !m.selected!.pinned) });
        add({ key: 'mail-move', text: '&Move to a folder…', icon: MoveIcon, shortcut: 'Alt+Shift+V', enabled: has, run: () => void this.askFolder() });
        add({ key: 'mail-new-folder', text: 'New &folder', icon: NewFolderIcon, run: () => void this.newFolder() });
        add({ key: 'mail-mark-all', text: 'Mark all as read', icon: MailOpenIcon, enabled: () => (m.folder?.unread ?? 0) > 0, run: () => this.markAllRead() });
    }

    /** Deletes to Deleted items with Undo; in Deleted items, deletes for good after asking. */
    async remove(list: MailMessage[]): Promise<void> {
        if (!list.length) return;
        if (list[0].folder === 'deleted') {
            if (await confirm(`Delete “${list[0].subject}” for good? This cannot be undone.`, { title: 'Delete for good', tone: 'danger' })) this.mail.destroy(list);
            return;
        }
        this.moveTo(list, 'deleted');
    }

    moveTo(list: MailMessage[], folder: string): void {
        if (!list.length) return;
        const name = this.mail.folders.find(f => f.id === folder)?.name ?? folder;
        const undo = this.mail.move(list, folder);
        this.shell.done(list.length === 1 ? `Moved to ${name}.` : `${list.length} messages moved to ${name}.`, undo);
    }

    async askFolder(): Promise<void> {
        const list = this.chosen;
        const name = await askText(this, 'Move to a folder', 'Folder name', '');
        if (!name) return;
        const f = this.mail.folders.find(x => x.name.toLowerCase() === name.toLowerCase()) ?? this.mail.addFolder(name, 'inbox');
        this.moveTo(list, f.id);
    }

    async newFolder(): Promise<void> {
        const parent = this.mail.folder?.kind === 'custom' || this.mail.folder?.kind === 'inbox' ? this.mail.state.folder : null;
        const name = await askText(this, 'New folder', 'Folder name');
        if (!name) return;
        const f = this.mail.addFolder(name, parent);
        this.mail.openFolder(f.id);
        this.shell.done(`Folder “${name}” made.`);
    }

    markAllRead(): void {
        const list = this.mail.messages.filter(x => x.folder === this.mail.state.folder && !x.read);
        this.mail.setRead(list, true);
        this.shell.done(`${list.length} messages marked as read.`, () => this.mail.setRead(list, false));
    }

    async emptyFolder(id: string): Promise<void> {
        const f = this.mail.folders.find(x => x.id === id);
        if (!f || !f.total) return;
        if (!(await confirm(`Delete the ${f.total} messages in ${f.name} for good?`, { title: `Empty ${f.name}`, tone: 'danger' }))) return;
        this.shell.done(`${this.mail.emptyFolder(id)} messages deleted.`);
    }

    folderMenu(): MenuItem[] {
        return this.mail.folders
            .filter(f => f.kind !== 'drafts' && f.kind !== 'sent')
            .map(f => ({ text: f.name, enabled: () => !!this.mail.selected && this.mail.selected.folder !== f.id, click: () => this.moveTo(this.chosen, f.id) }));
    }

    categoryMenu(): MenuItem[] {
        const m = this.mail;
        return [
            ...m.categories.map(c => ({
                text: c.name,
                checked: () => !!m.selected?.categories.includes(c.key),
                enabled: () => !!m.selected,
                click: () => m.setCategory(this.chosen, c.key, !m.selected!.categories.includes(c.key))
            })),
            { text: 'Clear all', beginGroup: true, enabled: () => !!m.selected?.categories.length, click: () => m.clearCategories(this.chosen) }
        ];
    }

    /** Quick steps: several things in one press. */
    quickStep(key: string): void {
        const m = this.mail;
        const list = this.chosen;
        if (key === 'team') return this.desk.newMail(['mert.kaya@example.com', 'lena.fischer@example.com', 'jonas.weber@example.com', 'hana.sato@example.com'], 'Website relaunch: ');
        if (!list.length) return;
        if (key === 'done') {
            m.setRead(list, true);
            m.setFlag(list, false);
            this.moveTo(list, 'archive');
        } else if (key === 'website') {
            this.moveTo(list, 'website');
        } else if (key === 'manager') {
            this.desk.forward(list[0]);
            const w = this.desk.active;
            if (w) w.draft.to.push('mert.kaya@example.com');
        }
    }

    tabs(): RibbonTab[] {
        const m = this.mail;
        const cmd = (command: string, extra: Partial<RibbonCommand> = {}): RibbonCommand => ({ key: command, command, ...extra });
        return [
            {
                key: 'home',
                text: '&Home',
                groups: [
                    {
                        key: 'mail-new',
                        text: 'New',
                        collapsible: false,
                        commands: [
                            cmd('mail-new', {
                                size: 'large',
                                type: 'split',
                                menu: [
                                    { text: 'Mail message', icon: NewMailIcon, click: () => this.desk.newMail() },
                                    { text: 'Event', icon: NewEventIcon, click: () => this.shell.open('/calendar', 'new') },
                                    { text: 'Contact', icon: PersonAddIcon, click: () => this.shell.open('/people', 'new') },
                                    { text: 'Task', icon: NewTaskIcon, click: () => this.shell.open('/tasks', 'new') }
                                ]
                            })
                        ]
                    },
                    {
                        key: 'mail-delete',
                        text: 'Delete',
                        priority: 1,
                        commands: [cmd('mail-delete', { size: 'large' }), cmd('mail-archive', { size: 'large' }), cmd('mail-junk')]
                    },
                    {
                        key: 'mail-respond',
                        text: 'Respond',
                        priority: 2,
                        commands: [cmd('mail-reply', { size: 'large' }), cmd('mail-reply-all', { size: 'large' }), cmd('mail-forward', { size: 'large' })]
                    },
                    {
                        key: 'mail-quick',
                        text: 'Quick steps',
                        icon: MoveIcon,
                        commands: [
                            {
                                key: 'quick-steps',
                                type: 'gallery',
                                text: 'Quick steps',
                                columns: 2,
                                items: [
                                    { key: 'done', text: 'Done', hint: 'Mark as read, clear the flag and archive', icon: glyphIcon('check') },
                                    { key: 'website', text: 'To Website', hint: 'Move to the Website relaunch folder', icon: FolderIcon },
                                    { key: 'manager', text: 'To manager', hint: 'Forward to Mert Kaya', icon: ForwardIcon },
                                    { key: 'team', text: 'Team email', hint: 'A new message to the website team', icon: NewMailIcon }
                                ],
                                click: e => e.item && this.quickStep(String(e.item.key))
                            }
                        ]
                    },
                    {
                        key: 'mail-move',
                        text: 'Move',
                        commands: [{ key: 'move-to', text: 'Move', icon: MoveIcon, size: 'large', type: 'menu', enabled: () => !!m.selected, menu: () => [...this.folderMenu(), { text: 'Another folder…', beginGroup: true, command: 'mail-move' }] }]
                    },
                    {
                        key: 'mail-tags',
                        text: 'Tags',
                        commands: [
                            cmd('mail-read'),
                            { key: 'categorize', text: 'Categorize', icon: TagIcon, type: 'menu', enabled: () => !!m.selected, menu: () => this.categoryMenu() },
                            cmd('mail-flag', { type: 'toggle', pressed: () => !!m.selected?.flagged }),
                            cmd('mail-pin', { type: 'toggle', pressed: () => !!m.selected?.pinned })
                        ]
                    },
                    {
                        key: 'mail-find',
                        text: 'Find',
                        priority: -1,
                        commands: [
                            {
                                key: 'filter',
                                type: 'content',
                                hint: 'Filter',
                                content: () => <DropDown label="Filter" labelMode="hidden" size="sm" style="inline-size: 8.5rem" items={FILTERS} textField="text" valueField="value" x-model={() => m.state.filter} />
                            }
                        ]
                    }
                ]
            },
            {
                key: 'folder',
                text: 'F&older',
                groups: [
                    { key: 'folder-new', text: 'New', commands: [cmd('mail-new-folder', { size: 'large' })] },
                    {
                        key: 'folder-actions',
                        text: 'Actions',
                        commands: [
                            cmd('mail-mark-all', { size: 'large' }),
                            { key: 'empty-deleted', text: 'Empty Deleted items', glyph: 'trash', enabled: () => (m.folderOf('deleted')?.total ?? 0) > 0, click: () => void this.emptyFolder('deleted') },
                            { key: 'empty-junk', text: 'Empty Junk email', icon: JunkIcon, enabled: () => (m.folderOf('junk')?.total ?? 0) > 0, click: () => void this.emptyFolder('junk') }
                        ]
                    }
                ]
            },
            {
                key: 'view',
                text: '&View',
                groups: [
                    {
                        key: 'mail-layout',
                        text: 'Layout',
                        priority: 1,
                        commands: [
                            { key: 'folder-pane', text: 'Folder pane', icon: SidebarIcon, size: 'large', type: 'toggle', pressed: () => m.state.folderPane, click: () => (m.state.folderPane = !m.state.folderPane) },
                            {
                                key: 'reading-pane',
                                text: 'Reading pane',
                                icon: () => (PANES.find(p => p.value === m.state.readingPane) ?? PANES[0]).icon(),
                                size: 'large',
                                type: 'menu',
                                menu: PANES.map(p => ({ text: p.text, icon: p.icon, checked: () => m.state.readingPane === p.value, click: () => this.placePane(p.value) }))
                            },
                            { key: 'preview', text: 'Message preview', icon: PreviewIcon, type: 'toggle', pressed: () => m.state.preview, click: () => (m.state.preview = !m.state.preview) }
                        ]
                    },
                    {
                        key: 'mail-arrange',
                        text: 'Arrangement',
                        commands: [
                            { key: 'sort', text: 'Sort by', icon: SortIcon, type: 'menu', menu: SORTS.map(s => ({ text: s.text, checked: () => m.state.sort === s.value, click: () => (m.state.sort = s.value) })) },
                            { key: 'show', text: 'Show', glyph: 'filter', type: 'menu', menu: FILTERS.map(f => ({ text: f.text, checked: () => m.state.filter === f.value, click: () => (m.state.filter = f.value) })) }
                        ]
                    },
                    ...lookGroups(this.settings)
                ]
            }
        ];
    }

    placePane(place: PanePlace): void {
        this.mail.state.readingPane = place;
    }

    /** The items of the menu of the right button over a message: it is chosen first, so the commands work on it. */
    messageMenu(target: MailMessage | undefined): MenuItem[] {
        if (target && target.id !== this.mail.state.selected) this.mail.select(target.id);
        if (!this.mail.selected) return [];
        return [
            { command: 'mail-reply' },
            { command: 'mail-reply-all' },
            { command: 'mail-forward' },
            { command: 'mail-read', beginGroup: true },
            { command: 'mail-flag' },
            { command: 'mail-pin' },
            { text: 'Categorize', icon: TagIcon, items: this.categoryMenu() },
            { text: 'Move', icon: MoveIcon, beginGroup: true, items: [...this.folderMenu(), { text: 'Another folder…', beginGroup: true, command: 'mail-move' }] },
            { command: 'mail-archive' },
            { command: 'mail-delete', tone: 'danger' }
        ];
    }

    folderMenuFor(f: MailFolder): MenuItem[] {
        return [
            { text: 'Open', click: () => this.mail.openFolder(f.id) },
            { text: 'New folder', icon: NewFolderIcon, click: () => void this.newFolder() },
            { text: 'Mark all as read', icon: MailOpenIcon, enabled: f.unread > 0, click: () => this.mail.setRead(this.mail.messages.filter(x => x.folder === f.id && !x.read), true) },
            { text: `Empty ${f.name}`, icon: glyphIcon('trash'), beginGroup: true, visible: f.kind === 'deleted' || f.kind === 'junk', enabled: f.total > 0, click: () => void this.emptyFolder(f.id) }
        ] as MenuItem[];
    }

    override view() {
        const m = this.mail;
        const rows = this.rows;
        const folderRows = new Map<ComponentBase, MailFolder>();
        return (
            <SplitContainer class="ml-split" position={260} fixedPanel="first" firstMinSize={180} secondMinSize={560} collapsed={() => (m.state.folderPane ? 'none' : 'first')} splitterLabel="Folder pane size">
                <Panel class="ml-pane ml-nav" scrollable="vertical">
                    <h2 class="ml-nav-title">{ME.email}</h2>
                    <TreeView<MailFolder>
                        class="ml-folder-tree"
                        label="Folders"
                        items={m.folders}
                        keyField="id"
                        textField="name"
                        parentField="parent"
                        expandedKeys={['inbox']}
                        iconField={(f: MailFolder) => FOLDER_ICONS[f.kind]()}
                        value={() => m.state.folder}
                        onSelectionChanged={e => (e.byUser && typeof e.value === 'string' ? m.openFolder(e.value) : null)}
                        itemTemplate={(f: MailFolder, host: ComponentBase<HTMLElement>) => {
                            folderRows.set(host, f);
                            host.controls.add(
                                <span class="ml-folder">
                                    <span class="ml-folder-name">{f.name}</span>
                                    <span class="ml-folder-count" aria-label={() => (f.unread ? `${f.unread} unread` : '')}>
                                        {() => (f.unread ? String(f.unread) : f.kind === 'drafts' && f.total ? `[${f.total}]` : '')}
                                    </span>
                                </span>
                            );
                            return () => folderRows.delete(host);
                        }}
                        onBuilt={(tree: ComponentBase) => {
                            attachContextMenu(tree, e => {
                                const f = [...folderRows].find(([host]) => host.motif.isEventFrom(e.event))?.[1] ?? m.folder;
                                return f ? this.folderMenuFor(f) : null;
                            });
                        }}
                    />
                </Panel>
                <SplitContainer
                    class="ml-split-inner"
                    orientation={() => (m.state.readingPane === 'bottom' ? 'vertical' : 'horizontal')}
                    position={() => (m.state.readingPane === 'bottom' ? '45%' : 400)}
                    fixedPanel={() => (m.state.readingPane === 'bottom' ? 'none' : 'first')}
                    firstMinSize={300}
                    secondMinSize={280}
                    collapsed={() => (m.state.readingPane === 'off' ? 'second' : 'none')}
                    splitterLabel="Reading pane size"
                >
                    <div class="ml-pane ml-list-pane">
                        <div class="ml-list-head">
                            <h1 class="ml-list-title">{() => m.folder?.name ?? ''}</h1>
                            <span class="ml-quiet ml-list-filter" x-wait={() => m.state.filter === 'all'}>
                                {() => FILTERS.find(f => f.value === m.state.filter)?.text ?? ''}
                            </span>
                        </div>
                        <ListBox<MailMessage, number>
                            class="ml-list"
                            label="Messages"
                            labelMode="hidden"
                            stretch
                            height="100%"
                            items={() => m.list}
                            valueField="id"
                            textField="subject"
                            groupField={(x: MailMessage) => m.groupOf(x)}
                            noItemsText={() => (m.state.query ? 'No message matches the search.' : 'Nothing in this folder.')}
                            value={() => m.state.selected}
                            onValueChanged={e => untracked(() => (e.value !== m.state.selected ? m.select((e.value as number | null) ?? null) : null))}
                            itemTemplate={(x: MailMessage, host: ComponentBase<HTMLElement>) => {
                                rows.set(host, x);
                                host.controls.add(<MessageRow message={x} model={m} />);
                                return () => rows.delete(host);
                            }}
                            onBuilt={(c: ComponentBase) => {
                                attachContextMenu(c, e => this.messageMenu([...rows].find(([host]) => host.motif.isEventFrom(e.event))?.[1]));
                            }}
                            ondblclick={() => (m.selected?.folder === 'drafts' ? this.desk.openDraft(m.selected) : null)}
                        />
                    </div>
                    <ReadingPane />
                </SplitContainer>
            </SplitContainer>
        );
    }
}
