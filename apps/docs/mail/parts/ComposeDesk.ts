import { reactive, useNavigation, type ComponentBase } from '@motifx/core';
import { toast } from '@motifx-community/ui';
import type { Draft } from '../model/draft';
import { MailModel } from '../model/MailModel';
import type { MailMessage } from '../model/mail-message';
import { PeopleModel } from '../model/PeopleModel';
import { ComposeWindow } from './ComposeWindow';
import { LOCALE } from '../locale';

const time = new Intl.DateTimeFormat(LOCALE, { dateStyle: 'medium', timeStyle: 'short' });

/**
 * The messages being written, each in a window of its own that stays open while the user moves between the parts of
 * the app; a minimized one waits in the strip at the bottom. The ribbon's "Message" tab works on the last one used.
 */
export class ComposeDesk {
    static inject = [MailModel, PeopleModel];
    readonly state = reactive({ active: null as number | null, open: 0 });
    readonly windows = new Map<number, ComposeWindow>();
    mail: MailModel;
    people: PeopleModel;
    host: ComponentBase | null = null;
    dock: ComponentBase | null = null;
    nextId = 1;

    constructor(mail: MailModel, people: PeopleModel) {
        this.mail = mail;
        this.people = people;
    }

    get active(): ComposeWindow | null {
        const id = this.state.active;
        return id === null ? null : (this.windows.get(id) ?? null);
    }

    newMail(to: string[] = [], subject = ''): void {
        this.open({ mode: 'new', to, subject, body: '' });
    }

    reply(m: MailMessage, all: boolean): void {
        const others = all ? [...m.to, ...m.cc].map(a => a.email).filter(e => e !== m.from.email && e !== 'ada.yilmaz@example.com') : [];
        this.open({
            mode: all ? 'replyAll' : 'reply',
            to: [m.from.email],
            cc: others,
            subject: m.subject.startsWith('Re: ') ? m.subject : `Re: ${m.subject}`,
            body: `\n\n${this.quote(m)}`,
            source: m.id
        });
    }

    forward(m: MailMessage): void {
        this.open({ mode: 'forward', subject: m.subject.startsWith('Fw: ') ? m.subject : `Fw: ${m.subject}`, body: `\n\n${this.quote(m)}`, attachments: [...m.attachments], source: m.id });
    }

    /** Opens a saved draft again, in its window if it is open already. */
    openDraft(m: MailMessage): void {
        for (const w of this.windows.values()) {
            if (w.draft.mode === 'draft' && w.draft.source === m.id) {
                w.form.activate();
                return;
            }
        }
        this.open({ mode: 'draft', to: m.to.map(a => a.email), cc: m.cc.map(a => a.email), subject: m.subject, body: m.body, importance: m.importance, attachments: [...m.attachments], source: m.id });
    }

    open(values: Partial<Draft>): void {
        const draft = reactive<Draft>({ id: this.nextId++, mode: 'new', to: [], cc: [], subject: '', body: '', importance: 'normal', attachments: [], source: null, ...values });
        const w = new ComposeWindow(draft, this, this.windows.size);
        this.windows.set(draft.id, w);
        this.state.open = this.windows.size;
        this.state.active = draft.id;
        w.form.show(this.host!);
    }

    send(w: ComposeWindow): void {
        if (!w.draft.to.length) {
            toast.caution('Add at least one recipient.', { title: 'Not sent' });
            w.focusTo();
            return;
        }
        const sent = this.mail.send(w.draft, this.people.people, reply => {
            toast.info(reply.subject, {
                title: `New message from ${reply.from.name}`,
                action: { text: 'Open', click: () => this.showMessage(reply) }
            });
        });
        w.done = true;
        w.form.close('ok');
        toast.success(`Sent to ${sent.to.map(a => a.name).join(', ')}.`, { title: 'Message sent' });
    }

    save(w: ComposeWindow): void {
        this.mail.saveDraft(w.draft, this.people.people);
        w.savedAt = new Date();
    }

    discard(w: ComposeWindow): void {
        this.mail.dropDraft(w.draft);
        w.done = true;
        w.form.close('cancel');
    }

    closed(w: ComposeWindow): void {
        this.windows.delete(w.draft.id);
        this.state.open = this.windows.size;
        if (this.state.active === w.draft.id) this.state.active = [...this.windows.keys()].pop() ?? null;
    }

    /** Shows a message in the mail screen: its folder, chosen. */
    showMessage(m: MailMessage): void {
        void useNavigation().navigate('/');
        this.mail.openFolder(m.folder);
        this.mail.select(m.id);
    }

    quote(m: MailMessage): string {
        const head = `**From:** ${m.from.name} <${m.from.email}>  \n**Sent:** ${time.format(m.received)}  \n**Subject:** ${m.subject}`;
        return `---\n\n${head}\n\n${m.body}`;
    }
}
