import { Component, FromService, untracked, type ComponentBase } from '@motifx/core';
import { Avatar, Button, DataGrid, Panel, SplitContainer, TreeView, commands, confirm, toast, type GridColumn, type RibbonCommand, type RibbonTab } from '@motifx-community/ui';
import { AppSettings } from '../AppSettings';
import { BirthdayIcon, MailIcon, NewEventIcon, PeopleIcon, PersonAddIcon, PhoneIcon, VideoIcon, glyphIcon } from '../icons';
import { MailModel } from '../model/MailModel';
import type { Person } from '../model/person';
import type { PersonGroup } from '../model/person-group';
import { PeopleModel } from '../model/PeopleModel';
import { ComposeDesk } from '../parts/ComposeDesk';
import { editContact } from '../parts/edit-contact';
import { lookGroups } from '../parts/look-groups';
import { shortTime } from '../parts/when';
import { ShellModel } from '../ShellModel';
import { LOCALE } from '../locale';

const birthday = new Intl.DateTimeFormat(LOCALE, { day: 'numeric', month: 'long' });
const StarFilled = glyphIcon('star-filled');

/** The address book: its lists at the side, the contacts in a grid, the contact chosen on a card. */
export default class PeopleScreen extends Component<HTMLDivElement> {
    private readonly people = FromService(PeopleModel)!;
    private readonly mail = FromService(MailModel)!;
    private readonly shell = FromService(ShellModel)!;
    private readonly desk = FromService(ComposeDesk)!;
    private readonly settings = FromService(AppSettings)!;
    private grid: DataGrid<Person> | null = null;

    constructor() {
        super('div');
        this.addCommands();
        this.shell.show({
            tabs: this.tabs(),
            searchHint: 'Search people',
            query: () => this.people.state.query,
            search: text => (this.people.state.query = text),
            status: () => {
                const g = this.people.group;
                return `${g?.name ?? ''}: ${this.people.list.length} of ${g?.count ?? 0} contacts shown`;
            }
        });
    }

    override onConfigured(): void {
        this.class.add('ml-people');
    }

    addCommands(): void {
        const p = this.people;
        const has = () => !!p.selected;
        const add = (c: Parameters<typeof commands.add>[0]) => commands.add({ category: 'People', scope: this, ...c });
        add({ key: 'people-new', text: '&New contact', icon: PersonAddIcon, shortcut: 'Alt+N', run: () => void this.newContact() });
        add({ key: 'people-edit', text: '&Edit', icon: glyphIcon('pencil'), shortcut: 'F2', enabled: has, run: () => void this.edit() });
        add({ key: 'people-delete', text: '&Delete', icon: glyphIcon('trash'), shortcut: 'Delete', enabled: has, run: () => void this.remove() });
        add({ key: 'people-favorite', text: 'Fa&vorite', icon: glyphIcon('star'), enabled: has, checked: () => !!p.selected?.favorite, run: () => this.toggleFavorite() });
        add({ key: 'people-mail', text: 'E&mail', icon: MailIcon, enabled: has, run: () => this.desk.newMail([p.selected!.email]) });
        add({ key: 'people-meet', text: '&Schedule a meeting', icon: NewEventIcon, enabled: has, run: () => this.shell.open('/calendar', 'new') });
        add({ key: 'people-call', text: '&Call', icon: PhoneIcon, enabled: () => !!p.selected?.phone, run: () => toast.info(`Calling ${p.selected!.name} on ${p.selected!.phone}…`, { title: 'Call' }) });
    }

    async newContact(): Promise<void> {
        const values = await editContact(this, this.people.blank(), this.people.groups, 'New contact');
        if (!values) return;
        const p = this.people.add(values);
        this.shell.done(`${p.name} added.`);
    }

    async edit(): Promise<void> {
        const p = this.people.selected;
        if (!p) return;
        const values = await editContact(this, p, this.people.groups, p.name);
        if (!values) return;
        this.people.update(p, values);
        this.grid?.repaintRows([p.id]);
    }

    async remove(): Promise<void> {
        const p = this.people.selected;
        if (!p) return;
        if (!(await confirm(`Delete ${p.name} from your contacts?`, { title: 'Delete contact', tone: 'danger' }))) return;
        const undo = this.people.remove([p]);
        this.shell.done(`${p.name} deleted.`, undo);
    }

    toggleFavorite(): void {
        const p = this.people.selected;
        if (!p) return;
        this.people.toggleFavorite(p);
        this.grid?.repaintRows([p.id]);
    }

    tabs(): RibbonTab[] {
        const cmd = (command: string, extra: Partial<RibbonCommand> = {}): RibbonCommand => ({ key: command, command, ...extra });
        return [
            {
                key: 'home',
                text: '&Home',
                groups: [
                    { key: 'people-new', text: 'New', collapsible: false, commands: [cmd('people-new', { size: 'large' })] },
                    { key: 'people-actions', text: 'Actions', priority: 1, commands: [cmd('people-edit', { size: 'large' }), cmd('people-delete'), cmd('people-favorite', { type: 'toggle', pressed: () => !!this.people.selected?.favorite })] },
                    { key: 'people-talk', text: 'Communicate', commands: [cmd('people-mail', { size: 'large' }), cmd('people-meet'), cmd('people-call')] },
                    {
                        key: 'people-lists',
                        text: 'Lists',
                        priority: -1,
                        commands: this.people.groups.map(g => ({ key: `people-list-${g.key}`, text: g.name, icon: PeopleIcon, type: 'toggle' as const, pressed: () => this.people.state.group === g.key, click: () => this.people.openGroup(g.key) }))
                    }
                ]
            },
            { key: 'view', text: '&View', groups: lookGroups(this.settings) }
        ];
    }

    columns(): GridColumn<Person>[] {
        return [
            {
                field: 'name',
                title: 'Name',
                width: 220,
                flex: 1,
                cell: ctx => (
                    <span class="ml-person-cell">
                        <Avatar name={() => ctx.row?.name ?? ''} size="xs" tone="auto" />
                        <span>{() => ctx.row?.name ?? ''}</span>
                        <span class="ml-star" x-wait={() => !ctx.row?.favorite} title="Favorite">
                            <StarFilled />
                        </span>
                    </span>
                )
            },
            { field: 'email', title: 'Email', width: 230 },
            { field: 'company', title: 'Company', width: 140 },
            { field: 'phone', title: 'Phone', width: 160 },
            { field: 'city', title: 'City', width: 110 }
        ];
    }

    groupTemplate(g: PersonGroup, host: ComponentBase<HTMLElement>): void {
        host.controls.add(
            <span class="ml-folder">
                <span class="ml-folder-name">{g.name}</span>
                <span class="ml-folder-count ml-quiet">{() => String(g.count)}</span>
            </span>
        );
    }

    override view() {
        const people = this.people;
        return (
            <SplitContainer class="ml-split" position={260} fixedPanel="first" firstMinSize={180} secondMinSize={640} splitterLabel="Lists pane size">
                <Panel class="ml-pane ml-nav" scrollable="vertical">
                    <h2 class="ml-nav-title">Contacts</h2>
                    <TreeView<PersonGroup>
                        class="ml-nav-tree"
                        label="Lists"
                        items={people.groups}
                        keyField="key"
                        textField="name"
                        iconField={(g: PersonGroup) => (g.key === 'favorites' ? glyphIcon('star')() : PeopleIcon())}
                        value={() => people.state.group}
                        onSelectionChanged={e => untracked(() => (e.byUser && typeof e.value === 'string' && e.value !== people.state.group ? people.openGroup(e.value) : null))}
                        itemTemplate={(g: PersonGroup, host: ComponentBase<HTMLElement>) => this.groupTemplate(g, host)}
                    />
                </Panel>
                <SplitContainer class="ml-split-inner" position={400} fixedPanel="second" firstMinSize={360} secondMinSize={320} splitterLabel="Contact card size">
                    <div class="ml-pane ml-grid-pane">
                        <div class="ml-pane-head">
                            <h1 class="ml-pane-title">{() => people.group?.name ?? ''}</h1>
                        </div>
                        <DataGrid<Person>
                            class="ml-people-grid"
                            label="Contacts"
                            rows={() => people.list}
                            rowKey="id"
                            columns={this.columns()}
                            locale="en"
                            settings={{ selection: 'single', striped: true, rowCount: true }}
                            selectedKeys={() => (people.state.selected === null ? [] : [people.state.selected])}
                            onSelectionChanged={e => untracked(() => (people.state.selected = (e.selection.keys[0] as number | undefined) ?? null))}
                            onRowDblClick={() => void this.edit()}
                            ref={(g: DataGrid<Person>) => (this.grid = g)}
                        />
                    </div>
                    <section class="ml-pane ml-card-pane" aria-label="Contact">
                        <div class="ml-reading-empty" x-wait={() => !!people.selected}>
                            <PeopleIcon />
                            <strong>Choose a contact to see their card</strong>
                        </div>
                        {people.selected && this.card(people.selected)}
                    </section>
                </SplitContainer>
            </SplitContainer>
        );
    }

    /** The card of the contact chosen: made for each contact, its fields follow the contact while it is shown. */
    card(p: Person) {
        const recent = this.mail.messages.filter(m => m.from.email === p.email).sort((a, b) => b.received.getTime() - a.received.getTime()).slice(0, 5);
        return (
            <div class="ml-card">
                <div class="ml-card-head">
                    <Avatar name={() => p.name} size="xl" tone="auto" status={() => p.status} label={() => `${p.name}, ${p.status}`} />
                    <div>
                        <h2 class="ml-card-name">{() => p.name}</h2>
                        <div class="ml-quiet">{() => [p.title, p.company].filter(Boolean).join(', ')}</div>
                    </div>
                </div>
                <div class="ml-card-actions">
                    <Button text="Email" icon={MailIcon} size="sm" variant="solid" tone="accent" onclick={() => this.desk.newMail([p.email])} />
                    <Button text="Meet" icon={VideoIcon} size="sm" variant="outline" onclick={() => this.shell.open('/calendar', 'new')} />
                    <Button text="Call" icon={PhoneIcon} size="sm" variant="outline" enabled={() => !!p.phone} onclick={() => toast.info(`Calling ${p.name} on ${p.phone}…`, { title: 'Call' })} />
                    <Button icon={() => glyphIcon(p.favorite ? 'star-filled' : 'star')()} size="sm" variant="ghost" toggle pressed={() => p.favorite} hint="Favorite" onclick={() => this.toggleFavorite()} />
                </div>
                <dl class="ml-card-fields">
                    <dt>Email</dt>
                    <dd>{() => p.email}</dd>
                    <dt x-wait={() => !p.phone}>Phone</dt>
                    <dd x-wait={() => !p.phone}>{() => p.phone}</dd>
                    <dt x-wait={() => !p.department}>Department</dt>
                    <dd x-wait={() => !p.department}>{() => p.department}</dd>
                    <dt x-wait={() => !p.city}>City</dt>
                    <dd x-wait={() => !p.city}>{() => p.city}</dd>
                    <dt x-wait={() => !p.birthday}>Birthday</dt>
                    <dd x-wait={() => !p.birthday}>
                        <BirthdayIcon />
                        {() => (p.birthday ? birthday.format(p.birthday) : '')}
                    </dd>
                </dl>
                <p class="ml-card-notes" x-wait={() => !p.notes}>
                    {() => p.notes}
                </p>
                <h3 class="ml-side-title">Recent mail</h3>
                <p class="ml-quiet" x-wait={() => recent.length > 0}>
                    No mail from them yet.
                </p>
                <ul class="ml-recent">
                    {recent.map(m => (
                        <li key={m.id}>
                            <button type="button" class="ml-link" onclick={() => this.desk.showMessage(m)}>
                                {m.subject}
                            </button>
                            <span class="ml-quiet">{shortTime(m.received)}</span>
                        </li>
                    ))}
                </ul>
            </div>
        );
    }
}
