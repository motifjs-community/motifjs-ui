import { reactive, untracked } from '@motifx/core';
import { TASK_LISTS, sampleTasks } from '../data/sample-tasks';
import { MailModel } from './MailModel';
import type { TaskItem } from './task-item';

export type TaskSort = 'due' | 'importance' | 'title' | 'created';

/**
 * The tasks and their lists. The smart lists gather tasks by a rule; "Flagged email" shows the flagged messages of the
 * mailbox as tasks, so finishing one clears the flag on the message.
 */
export class TaskModel {
    static inject = [MailModel];
    readonly lists = reactive(TASK_LISTS.map(l => ({ ...l })));
    readonly tasks = reactive(sampleTasks());
    readonly state = reactive({
        list: 'myday',
        selected: null as number | null,
        sort: 'due' as TaskSort,
        showDone: true,
        query: '',
        newTitle: ''
    });
    nextId = 100;
    mail: MailModel;

    constructor(mail: MailModel) {
        this.mail = mail;
        mail.onFlagsChanged(() => this.syncFlagged());
        this.syncFlagged();
        this.state.selected = this.list[0]?.id ?? null;
    }

    get selected(): TaskItem | null {
        const id = this.state.selected;
        return id === null ? null : (untracked(() => this.tasks.find(t => t.id === id)) ?? null);
    }

    get list(): TaskItem[] {
        const s = this.state;
        const q = s.query.trim().toLowerCase();
        const sorts: Record<TaskSort, (a: TaskItem, b: TaskItem) => number> = {
            due: (a, b) => (a.due?.getTime() ?? Infinity) - (b.due?.getTime() ?? Infinity) || a.id - b.id,
            importance: (a, b) => Number(b.important) - Number(a.important) || a.id - b.id,
            title: (a, b) => a.title.localeCompare(b.title),
            created: (a, b) => a.id - b.id
        };
        return this.tasks
            .filter(t => this.inList(t, s.list) && (s.showDone || !t.done) && (!q || t.title.toLowerCase().includes(q) || t.notes.toLowerCase().includes(q)))
            .sort((a, b) => Number(a.done) - Number(b.done) || sorts[s.sort](a, b));
    }

    inList(t: TaskItem, list: string): boolean {
        if (list === 'myday') return t.myDay;
        if (list === 'important') return t.important;
        if (list === 'planned') return t.due !== null;
        if (list === 'flagged') return t.message !== null;
        return t.list === list;
    }

    /** The name of a list; the names do not change, so no row follows the lists for it. */
    listName(key: string): string {
        return untracked(() => this.lists.find(l => l.key === key)?.name ?? '');
    }

    get listInfo() {
        const key = this.state.list;
        return untracked(() => this.lists.find(l => l.key === key));
    }

    listOf(key: string) {
        return untracked(() => this.lists.find(l => l.key === key));
    }

    openList(key: string): void {
        this.state.list = key;
        this.state.selected = untracked(() => this.list[0]?.id ?? null);
    }

    /** A new task in the list shown; a smart list gives it what makes it belong there. */
    add(title: string, due: Date | null = null): TaskItem | null {
        const text = title.trim();
        if (!text) return null;
        const list = this.state.list;
        const info = untracked(() => this.listInfo);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        this.tasks.push({
            id: this.nextId++,
            title: text,
            list: info && !info.smart ? list : 'tasks',
            due: due ?? (list === 'planned' ? today : null),
            important: list === 'important',
            done: false,
            myDay: list === 'myday',
            notes: '',
            categories: [],
            message: null
        });
        const t = this.tasks[this.tasks.length - 1];
        this.recount();
        this.state.selected = t.id;
        return t;
    }

    /** Finishing a task made from a message clears the message's flag; the task stays, done. */
    setDone(t: TaskItem, done: boolean): void {
        t.done = done;
        const m = t.message === null ? undefined : this.mail.messages.find(x => x.id === t.message);
        if (m && m.flagged === done) this.mail.setFlag([m], !done);
        this.recount();
    }

    setImportant(t: TaskItem, important: boolean): void {
        t.important = important;
        this.recount();
    }

    setMyDay(t: TaskItem, on: boolean): void {
        t.myDay = on;
        this.recount();
    }

    setDue(t: TaskItem, due: Date | null): void {
        t.due = due;
        this.recount();
    }

    moveTo(t: TaskItem, list: string): void {
        t.list = list;
        this.recount();
    }

    remove(t: TaskItem): () => void {
        const shown = untracked(() => this.list);
        const next = shown[shown.indexOf(t) + 1] ?? shown[shown.indexOf(t) - 1];
        const at = this.tasks.indexOf(t);
        this.tasks.splice(at, 1);
        this.recount();
        this.state.selected = next?.id ?? null;
        return () => {
            this.tasks.splice(at, 0, t);
            this.recount();
        };
    }

    /**
     * Keeps one task for each flagged message: added when a message is flagged (or open again when it was done), gone
     * when the flag is cleared before the task was done.
     */
    syncFlagged(): void {
        untracked(() => {
            const flagged = this.mail.messages.filter(m => m.flagged);
            for (const m of flagged) {
                const t = this.tasks.find(x => x.message === m.id);
                if (t) {
                    if (t.done) t.done = false;
                    continue;
                }
                this.tasks.push({ id: this.nextId++, title: m.subject, list: 'tasks', due: null, important: m.importance === 'high', done: false, myDay: false, notes: `From ${m.from.name}`, categories: [...m.categories], message: m.id });
            }
            for (const t of [...this.tasks]) {
                if (t.message !== null && !t.done && !flagged.some(m => m.id === t.message)) this.tasks.splice(this.tasks.indexOf(t), 1);
            }
            this.recount();
        });
    }

    recount(): void {
        untracked(() => {
            for (const l of this.lists) {
                const n = this.tasks.filter(t => !t.done && this.inList(t, l.key)).length;
                if (l.count !== n) l.count = n;
            }
        });
    }
}
