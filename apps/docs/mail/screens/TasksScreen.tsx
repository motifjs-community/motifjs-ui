import { Component, FromService, untracked, type ComponentBase } from '@motifx/core';
import {
    Button,
    CheckBox,
    DateBox,
    DropDown,
    ListBox,
    Panel,
    SplitContainer,
    Switch,
    TextArea,
    TextBox,
    TreeView,
    commands,
    type RibbonCommand,
    type RibbonTab
} from '@motifx-community/ui';
import { AppSettings } from '../AppSettings';
import { CalendarIcon, CheckCircleIcon, FlagIcon, ImportantIcon, MailIcon, NewTaskIcon, SortIcon, SunIcon, TasksIcon, TodayIcon, glyphIcon } from '../icons';
import { MailModel } from '../model/MailModel';
import type { TaskItem } from '../model/task-item';
import type { TaskList } from '../model/task-list';
import { TaskModel, type TaskSort } from '../model/TaskModel';
import { ComposeDesk } from '../parts/ComposeDesk';
import { lookGroups } from '../parts/look-groups';
import { TaskRow } from '../parts/TaskRow';
import { ShellModel } from '../ShellModel';
import { LOCALE } from '../locale';

const SORTS: { value: TaskSort; text: string }[] = [
    { value: 'due', text: 'Due date' },
    { value: 'importance', text: 'Importance' },
    { value: 'title', text: 'Title' },
    { value: 'created', text: 'Date created' }
];

const today = new Intl.DateTimeFormat(LOCALE, { weekday: 'long', day: 'numeric', month: 'long' });

const LIST_ICONS: Record<string, () => ComponentBase> = {
    myday: SunIcon,
    important: glyphIcon('star'),
    planned: CalendarIcon,
    flagged: FlagIcon
};

/** A day counted from today, at midnight. */
function inDays(days: number): Date {
    const d = new Date();
    d.setDate(d.getDate() + days);
    d.setHours(0, 0, 0, 0);
    return d;
}

/** The tasks: the lists at the side, the tasks of the list chosen with a line to add one, and the task chosen. */
export default class TasksScreen extends Component<HTMLDivElement> {
    private readonly tasks = FromService(TaskModel)!;
    private readonly mail = FromService(MailModel)!;
    private readonly shell = FromService(ShellModel)!;
    private readonly desk = FromService(ComposeDesk)!;
    private readonly settings = FromService(AppSettings)!;
    private adder: TextBox | null = null;

    constructor() {
        super('div');
        this.addCommands();
        this.shell.show({
            tabs: this.tabs(),
            searchHint: 'Search tasks',
            query: () => this.tasks.state.query,
            search: text => (this.tasks.state.query = text),
            status: () => {
                const list = this.tasks.list;
                return `${this.tasks.listInfo?.name ?? ''}: ${list.filter(t => !t.done).length} to do, ${list.filter(t => t.done).length} done`;
            }
        });
    }

    override onConfigured(): void {
        this.class.add('ml-tasks');
    }

    override onMounted(): void {
        if (this.shell.takeIntent() === 'new') this.adder?.focus();
    }

    addCommands(): void {
        const t = this.tasks;
        const has = () => !!t.selected;
        const add = (c: Parameters<typeof commands.add>[0]) => commands.add({ category: 'Tasks', scope: this, ...c });
        add({ key: 'task-new', text: '&New task', icon: NewTaskIcon, shortcut: 'Alt+N', run: () => this.adder?.focus() });
        add({ key: 'task-done', text: 'Mark &complete', icon: CheckCircleIcon, shortcut: 'Alt+D', enabled: has, checked: () => !!t.selected?.done, run: () => t.setDone(t.selected!, !t.selected!.done) });
        add({ key: 'task-important', text: '&Important', icon: ImportantIcon, shortcut: 'Alt+I', enabled: has, checked: () => !!t.selected?.important, run: () => t.setImportant(t.selected!, !t.selected!.important) });
        add({ key: 'task-myday', text: 'My &day', icon: SunIcon, shortcut: 'Alt+Y', enabled: has, checked: () => !!t.selected?.myDay, run: () => t.setMyDay(t.selected!, !t.selected!.myDay) });
        add({ key: 'task-delete', text: '&Delete', icon: glyphIcon('trash'), shortcut: 'Delete', enabled: has, run: () => this.remove() });
        add({ key: 'task-mail', text: 'Open the &message', icon: MailIcon, enabled: () => t.selected?.message != null, run: () => this.openMessage(t.selected!) });
    }

    remove(): void {
        const t = this.tasks.selected;
        if (!t) return;
        const undo = this.tasks.remove(t);
        this.shell.done(`“${t.title}” deleted.`, undo);
    }

    openMessage(t: TaskItem): void {
        const m = this.mail.messages.find(x => x.id === t.message);
        if (m) this.desk.showMessage(m);
    }

    setDue(days: number | null): void {
        const t = this.tasks.selected;
        if (t) this.tasks.setDue(t, days === null ? null : inDays(days));
    }

    addTask(): void {
        const t = this.tasks.add(this.tasks.state.newTitle);
        if (t) this.tasks.state.newTitle = '';
    }

    tabs(): RibbonTab[] {
        const t = this.tasks;
        const cmd = (command: string, extra: Partial<RibbonCommand> = {}): RibbonCommand => ({ key: command, command, ...extra });
        return [
            {
                key: 'home',
                text: '&Home',
                groups: [
                    { key: 'task-new', text: 'New', collapsible: false, commands: [cmd('task-new', { size: 'large' })] },
                    {
                        key: 'task-manage',
                        text: 'Manage',
                        priority: 2,
                        commands: [cmd('task-done', { size: 'large', type: 'toggle', pressed: () => !!t.selected?.done }), cmd('task-delete'), cmd('task-mail')]
                    },
                    {
                        key: 'task-follow',
                        text: 'Follow up',
                        priority: 1,
                        commands: [
                            {
                                type: 'row',
                                key: 'task-due-row',
                                commands: [
                                    { key: 'due-today', text: 'Today', icon: TodayIcon, enabled: () => !!t.selected, click: () => this.setDue(0) },
                                    { key: 'due-tomorrow', text: 'Tomorrow', glyph: 'calendar', enabled: () => !!t.selected, click: () => this.setDue(1) },
                                    { key: 'due-week', text: 'Next week', glyph: 'chevron-end', enabled: () => !!t.selected, click: () => this.setDue(7) },
                                    { key: 'due-none', text: 'No date', glyph: 'dismiss', enabled: () => !!t.selected?.due, click: () => this.setDue(null) }
                                ]
                            },
                            cmd('task-important', { type: 'toggle', pressed: () => !!t.selected?.important }),
                            cmd('task-myday', { type: 'toggle', pressed: () => !!t.selected?.myDay })
                        ]
                    },
                    {
                        key: 'task-arrange',
                        text: 'Arrange',
                        commands: [
                            { key: 'task-sort', text: 'Sort by', icon: SortIcon, type: 'menu', menu: SORTS.map(s => ({ text: s.text, checked: () => t.state.sort === s.value, click: () => (t.state.sort = s.value) })) },
                            { key: 'task-show-done', text: 'Show completed', icon: CheckCircleIcon, type: 'toggle', pressed: () => t.state.showDone, click: () => (t.state.showDone = !t.state.showDone) }
                        ]
                    }
                ]
            },
            { key: 'view', text: '&View', groups: lookGroups(this.settings) }
        ];
    }

    listTemplate(l: TaskList, host: ComponentBase<HTMLElement>): void {
        host.controls.add(
            <span class="ml-folder">
                <span class="ml-folder-name">{l.name}</span>
                <span class="ml-folder-count ml-quiet">{() => (l.count ? String(l.count) : '')}</span>
            </span>
        );
    }

    override view() {
        const t = this.tasks;
        const lists = [...t.lists.filter(l => l.smart), ...t.lists.filter(l => !l.smart)];
        return (
            <SplitContainer class="ml-split" position={260} fixedPanel="first" firstMinSize={180} secondMinSize={640} splitterLabel="Lists pane size">
                <Panel class="ml-pane ml-nav" scrollable="vertical">
                    <h2 class="ml-nav-title">Lists</h2>
                    <TreeView<TaskList>
                        class="ml-nav-tree"
                        label="Task lists"
                        items={lists}
                        keyField="key"
                        textField="name"
                        iconField={(l: TaskList) => (LIST_ICONS[l.key] ?? TasksIcon)()}
                        value={() => t.state.list}
                        onSelectionChanged={e => untracked(() => (e.byUser && typeof e.value === 'string' && e.value !== t.state.list ? t.openList(e.value) : null))}
                        itemTemplate={(l: TaskList, host: ComponentBase<HTMLElement>) => this.listTemplate(l, host)}
                    />
                </Panel>
                <SplitContainer class="ml-split-inner" position={400} fixedPanel="second" firstMinSize={360} secondMinSize={320} splitterLabel="Task details size">
                    <div class="ml-pane ml-list-pane">
                        <div class="ml-pane-head ml-tasks-head">
                            <TasksIcon />
                            <div>
                                <h1 class="ml-pane-title">{() => t.listInfo?.name ?? ''}</h1>
                                <span class="ml-quiet" x-wait={() => t.state.list !== 'myday'}>
                                    {today.format(new Date())}
                                </span>
                            </div>
                        </div>
                        <div class="ml-task-add" x-wait={() => t.state.list === 'flagged'}>
                            <TextBox
                                label="Add a task"
                                labelMode="hidden"
                                placeholder="Add a task, then press Enter"
                                icon={glyphIcon('plus')}
                                stretch
                                x-model={() => t.state.newTitle}
                                onEnter={() => this.addTask()}
                                ref={(c: TextBox) => (this.adder = c)}
                            />
                        </div>
                        <ListBox<TaskItem, number>
                            class="ml-list ml-task-list"
                            label="Tasks"
                            labelMode="hidden"
                            stretch
                            height="100%"
                            items={() => t.list}
                            valueField="id"
                            textField="title"
                            noItemsText={() => (t.state.list === 'flagged' ? 'Flag a message and it shows up here.' : 'Nothing to do here.')}
                            value={() => t.state.selected}
                            onValueChanged={e => untracked(() => (e.value !== t.state.selected ? (t.state.selected = (e.value as number | null) ?? null) : null))}
                            itemTemplate={(x: TaskItem, host: ComponentBase<HTMLElement>) => {
                                host.controls.add(<TaskRow task={x} model={t} />);
                            }}
                            ondblclick={() => t.selected && t.setDone(t.selected, !t.selected.done)}
                        />
                    </div>
                    <section class="ml-pane ml-card-pane" aria-label="Task">
                        <div class="ml-reading-empty" x-wait={() => !!t.selected}>
                            <TasksIcon />
                            <strong>Choose a task to see it</strong>
                        </div>
                        {t.selected && this.details(t.selected)}
                    </section>
                </SplitContainer>
            </SplitContainer>
        );
    }

    /** The task chosen, every field editable: made for each task, its fields follow the task. */
    details(task: TaskItem) {
        const t = this.tasks;
        const own = t.lists.filter(l => !l.smart);
        return (
            <div class="ml-card ml-task-card">
                <TextBox label="Title" stretch x-model={() => task.title} />
                <div class="ml-task-switches">
                    <CheckBox label="Completed" value={() => task.done} onValueChanged={e => e.value !== task.done && t.setDone(task, e.value === true)} />
                    <CheckBox label="Important" value={() => task.important} onValueChanged={e => e.value !== task.important && t.setImportant(task, e.value === true)} />
                    <Switch label="Add to My day" value={() => task.myDay} onValueChanged={e => e.value !== task.myDay && t.setMyDay(task, e.value === true)} />
                </div>
                <DateBox label="Due" clearButton value={() => task.due} onValueChanged={e => (e.value?.getTime() ?? null) !== (task.due?.getTime() ?? null) && t.setDue(task, e.value ?? null)} />
                <DropDown label="List" items={own} textField="name" valueField="key" value={() => task.list} onValueChanged={e => typeof e.value === 'string' && e.value !== task.list && t.moveTo(task, e.value)} />
                <TextArea label="Notes" stretch autoGrow minRows={4} maxRows={12} x-model={() => task.notes} />
                <div class="ml-task-actions">
                    <Button text="Open the message" icon={MailIcon} variant="outline" size="sm" x-wait={() => task.message === null} onclick={() => this.openMessage(task)} />
                    <Button text="Delete task" icon={glyphIcon('trash')} variant="ghost" tone="danger" size="sm" onclick={() => this.remove()} />
                </div>
            </div>
        );
    }
}
