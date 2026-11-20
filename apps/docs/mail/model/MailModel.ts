import { Emitter, reactive, untracked } from '@motifx/core';
import type { ToolbarCustomization } from '@motifx-community/ui';
import { CATEGORIES, REPLIES, sampleFolders, sampleMessages } from '../data/sample-mail';
import { ME } from '../data/sample-people';
import type { Category } from './category';
import type { Draft } from './draft';
import type { MailAddress } from './mail-address';
import type { MailFolder } from './mail-folder';
import type { MailMessage } from './mail-message';

export type MailFilter = 'all' | 'unread' | 'flagged' | 'attachments';
export type MailSort = 'date' | 'from' | 'subject' | 'importance';
export type ReadingPane = 'right' | 'bottom' | 'off';

const DAY = 86_400_000;

/** Messages that come in on Send / Receive, one at a time. */
const INCOMING: Omit<MailMessage, 'id' | 'received'>[] = [
    {
        folder: 'inbox',
        from: { name: 'Lena Fischer', email: 'lena.fischer@example.com' },
        to: [ME],
        cc: [],
        subject: 'Quick question about the footer',
        body: 'Hi Ada, do we keep the newsletter sign-up in the footer, or does it move to the blog? Lena',
        read: false,
        flagged: false,
        pinned: false,
        importance: 'normal',
        categories: ['project'],
        attachments: []
    },
    {
        folder: 'inbox',
        from: { name: 'Priya Raman', email: 'priya.raman@example.com' },
        to: [ME],
        cc: [],
        subject: 'Shipping step: a first test',
        body: 'We tried showing the delivery date before the price on the shipping step. **Paid orders went up by 4%** in the first two days. More soon. Priya',
        read: false,
        flagged: false,
        pinned: false,
        importance: 'high',
        categories: [],
        attachments: [{ name: 'shipping-test.pdf', size: 120_832 }]
    },
    {
        folder: 'newsletters',
        from: { name: 'Interface Weekly', email: 'digest@weekly.example.com' },
        to: [ME],
        cc: [],
        subject: 'Special issue: keyboards',
        body: '## Special issue\n\n- Shortcuts people actually learn\n- Focus you can see',
        read: false,
        flagged: false,
        pinned: false,
        importance: 'low',
        categories: [],
        attachments: []
    }
];

/**
 * The mailbox and what can be done with it: the folders, the messages, the folder and message shown, and how the list
 * is filtered, sorted and laid out. The screens bind to it and call its operations; it stays while the user visits the
 * other parts of the app, so the mail is as they left it.
 */
export class MailModel {
    readonly categories: Category[] = CATEGORIES;
    readonly folders = reactive(sampleFolders());
    readonly messages = reactive(sampleMessages());
    readonly state = reactive({
        folder: 'inbox',
        selected: null as number | null,
        filter: 'all' as MailFilter,
        sort: 'date' as MailSort,
        query: '',
        readingPane: 'right' as ReadingPane,
        folderPane: true,
        preview: true
    });
    /** What the user changed in the reading pane's toolbar. */
    readingTools: ToolbarCustomization | null = null;
    nextId = 1000;
    incoming = 0;
    replyTimers: number[] = [];
    flagsChanged = new Emitter<void>();
    /** Occurs when messages are flagged or their flag is cleared; the tasks keep one task for each flagged message. */
    readonly onFlagsChanged = this.flagsChanged.event;

    constructor() {
        this.recount();
        this.state.selected = this.list[0]?.id ?? null;
    }

    /** The folder shown. It follows the folder's id; whoever reads its fields follows them. */
    get folder(): MailFolder | undefined {
        return this.folderOf(this.state.folder);
    }

    /** The message chosen. It follows the chosen id, not the whole list; whoever reads its fields follows them. */
    get selected(): MailMessage | null {
        const id = this.state.selected;
        return id === null ? null : (untracked(() => this.messages.find(m => m.id === id)) ?? null);
    }

    folderOf(id: string): MailFolder | undefined {
        return untracked(() => this.folders.find(f => f.id === id));
    }

    /** The messages of the list: the folder's, filtered, searched and sorted, pinned ones first. */
    get list(): MailMessage[] {
        const s = this.state;
        const q = s.query.trim().toLowerCase();
        const shown = this.messages.filter(m => {
            if (m.folder !== s.folder) return false;
            if (s.filter === 'unread' && m.read) return false;
            if (s.filter === 'flagged' && !m.flagged) return false;
            if (s.filter === 'attachments' && !m.attachments.length) return false;
            return !q || m.subject.toLowerCase().includes(q) || m.from.name.toLowerCase().includes(q) || m.body.toLowerCase().includes(q);
        });
        const order: Record<string, number> = { high: 0, normal: 1, low: 2 };
        const by: Record<MailSort, (a: MailMessage, b: MailMessage) => number> = {
            date: (a, b) => b.received.getTime() - a.received.getTime(),
            from: (a, b) => this.peerOf(a).name.localeCompare(this.peerOf(b).name) || b.received.getTime() - a.received.getTime(),
            subject: (a, b) => a.subject.localeCompare(b.subject),
            importance: (a, b) => order[a.importance] - order[b.importance] || b.received.getTime() - a.received.getTime()
        };
        return shown.sort((a, b) => Number(b.pinned) - Number(a.pinned) || by[s.sort](a, b));
    }

    /** The heading a message is listed under: pinned, then by the sort (the day it came, the sender's initial, the importance). */
    groupOf(m: MailMessage): string {
        if (m.pinned) return 'Pinned';
        const sort = this.state.sort;
        if (sort === 'from') return this.peerOf(m).name.charAt(0).toUpperCase();
        if (sort === 'subject') return m.subject.charAt(0).toUpperCase();
        if (sort === 'importance') return { high: 'High importance', normal: 'Normal importance', low: 'Low importance' }[m.importance];
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const t = m.received.getTime();
        if (t >= today.getTime()) return 'Today';
        if (t >= today.getTime() - DAY) return 'Yesterday';
        const monday = today.getTime() - ((today.getDay() + 6) % 7) * DAY;
        if (t >= monday) return 'This week';
        if (t >= monday - 7 * DAY) return 'Last week';
        return 'Older';
    }

    /** Who the user wrote to in sent items and drafts, who wrote to them everywhere else. */
    peerOf(m: MailMessage): MailAddress {
        return m.folder === 'sent' || m.folder === 'drafts' ? (m.to[0] ?? m.from) : m.from;
    }

    categoryOf(key: string): Category | undefined {
        return this.categories.find(c => c.key === key);
    }

    openFolder(id: string): void {
        if (this.state.folder === id) return;
        this.state.folder = id;
        this.state.query = '';
        this.state.selected = untracked(() => this.list[0]?.id ?? null);
    }

    select(id: number | null): void {
        this.state.selected = id;
        const m = untracked(() => this.selected);
        if (m && !m.read) {
            m.read = true;
            this.recount();
        }
    }

    setRead(list: MailMessage[], read: boolean): void {
        list.forEach(m => (m.read = read));
        this.recount();
    }

    setFlag(list: MailMessage[], flagged: boolean): void {
        list.forEach(m => (m.flagged = flagged));
        this.flagsChanged.fire();
    }

    setPinned(list: MailMessage[], pinned: boolean): void {
        list.forEach(m => (m.pinned = pinned));
    }

    setCategory(list: MailMessage[], key: string, on: boolean): void {
        for (const m of list) {
            const has = m.categories.includes(key);
            if (on && !has) m.categories.push(key);
            if (!on && has) m.categories.splice(m.categories.indexOf(key), 1);
        }
    }

    clearCategories(list: MailMessage[]): void {
        list.forEach(m => m.categories.splice(0));
    }

    /** Moves the messages; returns what puts them back. The selection goes to the message after them. */
    move(list: MailMessage[], folder: string): () => void {
        const from = list.map(m => ({ m, folder: m.folder }));
        const next = this.nextAfter(list);
        list.forEach(m => (m.folder = folder));
        this.recount();
        if (list.some(m => m.id === this.state.selected)) this.state.selected = next?.id ?? null;
        return () => {
            from.forEach(x => (x.m.folder = x.folder));
            this.recount();
        };
    }

    /** Deletes for good the messages already in deleted items. */
    destroy(list: MailMessage[]): void {
        if (!list.length) return;
        const next = this.nextAfter(list);
        for (const m of list) {
            const at = this.messages.indexOf(m);
            if (at >= 0) this.messages.splice(at, 1);
        }
        this.recount();
        this.state.selected = next?.id ?? null;
    }

    emptyFolder(id: string): number {
        const list = this.messages.filter(m => m.folder === id);
        this.destroy(list);
        return list.length;
    }

    addFolder(name: string, parent: string | null): MailFolder {
        const f = { id: `folder-${this.nextId++}`, name, kind: 'custom' as const, parent, unread: 0, total: 0 };
        this.folders.push(f);
        return this.folders[this.folders.length - 1];
    }

    /** Takes in the next message waiting on the server; `null` when there is none. */
    receive(): MailMessage | null {
        const next = INCOMING[this.incoming];
        if (!next) return null;
        this.incoming++;
        return this.deliver({ ...next, id: this.nextId++, received: new Date(), to: [...next.to], cc: [], categories: [...next.categories], attachments: [...next.attachments] });
    }

    /** Puts the draft in sent items. A known colleague answers a little later; `answered` hears about it. */
    send(draft: Draft, people: MailAddress[], answered: (m: MailMessage) => void): MailMessage {
        const to = draft.to.map(e => this.addressOf(e, people));
        const sent = this.deliver({
            id: this.nextId++,
            folder: 'sent',
            from: ME,
            to,
            cc: draft.cc.map(e => this.addressOf(e, people)),
            subject: draft.subject || '(no subject)',
            body: draft.body,
            received: new Date(),
            read: true,
            flagged: false,
            pinned: false,
            importance: draft.importance,
            categories: [],
            attachments: [...draft.attachments]
        });
        this.dropDraft(draft);
        const first = to.find(a => REPLIES[a.email]);
        if (first) {
            const timer = window.setTimeout(() => {
                const reply = this.deliver({
                    id: this.nextId++,
                    folder: 'inbox',
                    from: first,
                    to: [ME],
                    cc: [],
                    subject: sent.subject.startsWith('Re: ') ? sent.subject : `Re: ${sent.subject}`,
                    body: `${REPLIES[first.email]}\n\n> ${sent.body.split('\n').join('\n> ')}`,
                    received: new Date(),
                    read: false,
                    flagged: false,
                    pinned: false,
                    importance: 'normal',
                    categories: [],
                    attachments: []
                });
                answered(reply);
            }, 6000);
            this.replyTimers.push(timer);
        }
        return sent;
    }

    /** Keeps the draft in the drafts folder, as a new message or over the one it was opened from. */
    saveDraft(draft: Draft, people: MailAddress[]): MailMessage {
        const values = {
            to: draft.to.map(e => this.addressOf(e, people)),
            cc: draft.cc.map(e => this.addressOf(e, people)),
            subject: draft.subject,
            body: draft.body,
            importance: draft.importance,
            attachments: [...draft.attachments],
            received: new Date()
        };
        const saved = draft.mode === 'draft' ? this.messages.find(m => m.id === draft.source && m.folder === 'drafts') : undefined;
        if (saved) {
            Object.assign(saved, values);
            return saved;
        }
        const m = this.deliver({ id: this.nextId++, folder: 'drafts', from: ME, read: true, flagged: false, pinned: false, categories: [], ...values });
        draft.mode = 'draft';
        draft.source = m.id;
        return m;
    }

    dropDraft(draft: Draft): void {
        if (draft.mode !== 'draft') return;
        const saved = this.messages.find(m => m.id === draft.source && m.folder === 'drafts');
        if (saved) this.destroy([saved]);
    }

    stop(): void {
        this.replyTimers.forEach(t => clearTimeout(t));
        this.replyTimers = [];
    }

    deliver(m: MailMessage): MailMessage {
        this.messages.push(m);
        this.recount();
        return this.messages[this.messages.length - 1];
    }

    addressOf(email: string, people: MailAddress[]): MailAddress {
        return people.find(p => p.email === email) ?? { name: email, email };
    }

    nextAfter(list: MailMessage[]): MailMessage | undefined {
        const shown = untracked(() => this.list);
        const last = Math.max(...list.map(m => shown.indexOf(m)));
        return shown.slice(last + 1).find(m => !list.includes(m)) ?? [...shown].reverse().find(m => !list.includes(m));
    }

    /** Writes each folder's unread and total counts, which the folder pane and the rail show. */
    recount(): void {
        untracked(() => {
            const unread = new Map<string, number>();
            const total = new Map<string, number>();
            for (const m of this.messages) {
                total.set(m.folder, (total.get(m.folder) ?? 0) + 1);
                if (!m.read) unread.set(m.folder, (unread.get(m.folder) ?? 0) + 1);
            }
            for (const f of this.folders) {
                const u = unread.get(f.id) ?? 0;
                const t = total.get(f.id) ?? 0;
                if (f.unread !== u) f.unread = u;
                if (f.total !== t) f.total = t;
            }
        });
    }
}
