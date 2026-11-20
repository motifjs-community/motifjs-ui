import { reactive, type Component } from '@motifx/core';
import { Button, Chip, MxForm, Stack, TagBox, TextArea, TextBox, messageBox, type FormClosingEventArgs } from '@motifx-community/ui';
import { AttachIcon, MailIcon, glyphIcon } from '../icons';
import type { Draft } from '../model/draft';
import type { Person } from '../model/person';
import type { ComposeDesk } from './ComposeDesk';
import { fileSize } from './file-size';
import { LOCALE } from '../locale';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const time = new Intl.DateTimeFormat(LOCALE, { hour: '2-digit', minute: '2-digit' });

/** One message being written: a modeless window that can be minimized to the strip, moved and made full size. */
export class ComposeWindow {
    readonly draft: Draft;
    readonly desk: ComposeDesk;
    readonly form: MxForm;
    readonly view = reactive({ cc: false, savedAt: null as Date | null });
    readonly start: string;
    done = false;
    toBox: TagBox<Person, string> | null = null;
    files: Component<HTMLInputElement> | null = null;

    constructor(draft: Draft, desk: ComposeDesk, index: number) {
        this.draft = draft;
        this.desk = desk;
        this.start = this.snapshot();
        this.view.cc = draft.cc.length > 0;
        const step = (index % 5) * 28;
        this.form = new MxForm({
            class: 'ml-compose-window',
            title: () => draft.subject.trim() || 'New message',
            icon: MailIcon,
            width: '44rem',
            height: '34rem',
            startPosition: 'manual',
            left: 180 + step,
            top: 150 + step,
            showMinimize: true,
            showMaximize: true,
            minimizeTarget: desk.dock,
            content: this.content(),
            footer: this.footer(),
            onActivate: () => (desk.state.active = draft.id),
            onShown: () => (draft.to.length ? null : this.focusTo()),
            onClosing: e => this.closing(e),
            onClosed: () => desk.closed(this)
        });
    }

    get savedAt(): Date | null {
        return this.view.savedAt;
    }
    set savedAt(at: Date | null) {
        this.view.savedAt = at;
    }

    focusTo(): void {
        this.toBox?.focus();
    }

    attach(): void {
        this.files?.element.click();
    }

    toggleCc(): void {
        this.view.cc = !this.view.cc;
    }

    snapshot(): string {
        const d = this.draft;
        return JSON.stringify([d.to, d.cc, d.subject, d.body, d.importance, d.attachments.length]);
    }

    closing(e: FormClosingEventArgs): void {
        if (this.done || this.snapshot() === this.start) return;
        e.cancel = true;
        void this.askToSave();
    }

    async askToSave(): Promise<void> {
        const answer = await messageBox({ title: 'Save this message?', text: 'The message has not been sent. Keep it in Drafts?', buttons: ['yes', 'no', 'cancel'], tone: 'caution' });
        if (answer === 'yes') {
            this.desk.save(this);
            this.done = true;
            this.form.close('ok');
        } else if (answer === 'no') {
            this.desk.discard(this);
        }
    }

    addFiles(input: HTMLInputElement): void {
        for (const file of Array.from(input.files ?? [])) this.draft.attachments.push({ name: file.name, size: file.size });
        input.value = '';
    }

    content() {
        const d = this.draft;
        const people = this.desk.people.people;
        const recipients = {
            items: people,
            textField: 'name',
            valueField: 'email',
            acceptCustomValue: true,
            customValue: (text: string) => (EMAIL.test(text.trim()) ? text.trim() : null),
            placeholder: 'Name or address',
            autoHighlight: true,
            labelMode: 'side' as const,
            variant: 'underline' as const,
            stretch: true
        };
        return (
            <div class="ml-compose">
                <div class="ml-compose-row">
                    <TagBox<Person, string> {...recipients} label="To" x-model={() => d.to} ref={(c: TagBox<Person, string>) => (this.toBox = c)} />
                    <Button text="Cc" size="sm" variant="ghost" toggle pressed={() => this.view.cc} hint="Show the Cc line" onclick={() => this.toggleCc()} />
                </div>
                <div class="ml-compose-row" x-wait={() => !this.view.cc}>
                    <TagBox<Person, string> {...recipients} label="Cc" x-model={() => d.cc} />
                </div>
                <TextBox label="Subject" labelMode="side" variant="underline" stretch x-model={() => d.subject} />
                <div class="ml-compose-files" x-wait={() => !d.attachments.length}>
                    {d.attachments.map(a => (
                        <Chip key={a.name} text={`${a.name} · ${fileSize(a.size)}`} icon={AttachIcon} removable onRemove={() => d.attachments.splice(d.attachments.indexOf(a), 1)} />
                    ))}
                </div>
                <TextArea class="ml-compose-text" label="Message" labelMode="hidden" variant="outline" stretch placeholder="Write your message" x-model={() => d.body} />
                <input type="file" multiple hidden ref={(c: Component<HTMLInputElement>) => (this.files = c)} onchange={(e: Event) => this.addFiles(e.target as HTMLInputElement)} />
            </div>
        );
    }

    footer() {
        return (
            <Stack orientation="horizontal" align="center" gap="sm" class="ml-compose-footer">
                <Button text="Send" variant="solid" tone="accent" icon={glyphIcon('send')} onclick={() => this.desk.send(this)} />
                <Button text="Discard" variant="outline" onclick={() => this.desk.discard(this)} />
                <Button icon={AttachIcon} variant="ghost" hint="Attach a file" onclick={() => this.attach()} />
                <Button text="Save draft" variant="ghost" onclick={() => this.desk.save(this)} />
                <span class="ml-compose-saved" role="status">
                    {() => (this.view.savedAt ? `Draft saved at ${time.format(this.view.savedAt)}` : '')}
                </span>
            </Stack>
        );
    }
}
