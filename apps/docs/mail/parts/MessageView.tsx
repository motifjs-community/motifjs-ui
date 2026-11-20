import { reactive } from '@motifx/core';
import { Avatar, Button, Chip, Markdown, Stack, TextArea, toast } from '@motifx-community/ui';
import { AttachIcon, DraftsIcon, JunkIcon } from '../icons';
import type { MailAddress } from '../model/mail-address';
import type { MailMessage } from '../model/mail-message';
import type { MailModel } from '../model/MailModel';
import type { ComposeDesk } from './ComposeDesk';
import { fileSize } from './file-size';
import { longTime } from './when';

const names = (list: MailAddress[]) => list.map(a => a.name).join('; ');

/**
 * One message in the reading pane: made for the message chosen and made again for the next one; its marks follow
 * the message while it is shown. A quick reply at the end sends without opening a window.
 */
export function MessageView(props: { message: MailMessage; model: MailModel; desk: ComposeDesk }) {
    const m = props.message;
    const model = props.model;
    const desk = props.desk;
    const quick = reactive({ text: '' });
    const sendQuick = () => {
        if (!quick.text.trim()) return;
        const draft = { id: 0, mode: 'reply' as const, to: [m.from.email], cc: [], subject: m.subject.startsWith('Re: ') ? m.subject : `Re: ${m.subject}`, body: quick.text, importance: 'normal' as const, attachments: [], source: m.id };
        model.send(draft, desk.people.people, reply => toast.info(reply.subject, { title: `New message from ${reply.from.name}`, action: { text: 'Open', click: () => desk.showMessage(reply) } }));
        quick.text = '';
        toast.success(`Sent to ${m.from.name}.`, { title: 'Reply sent' });
    };
    return (
        <article class="ml-message" aria-label={() => m.subject}>
            <div class="ml-banner" x-wait={() => m.folder !== 'junk'} role="note">
                <JunkIcon />
                <span>This message was moved to Junk email. Links and pictures in it are turned off.</span>
                <Button text="It is not junk" size="sm" variant="outline" onclick={() => model.move([m], 'inbox')} />
            </div>
            <div class="ml-banner" x-wait={() => m.folder !== 'drafts'} role="note">
                <DraftsIcon />
                <span>This message has not been sent.</span>
                <Button text="Continue writing" size="sm" variant="outline" onclick={() => desk.openDraft(m)} />
            </div>
            <h2 class="ml-message-subject">{() => m.subject || '(no subject)'}</h2>
            <div class="ml-message-cats" x-wait={() => !m.categories.length}>
                {m.categories.map(key => (
                    <Chip key={key} size="sm" removable text={model.categoryOf(key)?.name ?? key} tone={model.categoryOf(key)?.tone ?? 'standard'} onRemove={() => model.setCategory([m], key, false)} />
                ))}
            </div>
            <div class="ml-message-head">
                <Avatar name={m.from.name} size="lg" tone="auto" />
                <div class="ml-message-who">
                    <div>
                        <strong>{m.from.name}</strong> <span class="ml-quiet">&lt;{m.from.email}&gt;</span>
                    </div>
                    <div class="ml-quiet">{`To: ${names(m.to)}`}</div>
                    <div class="ml-quiet" x-wait={() => !m.cc.length}>
                        {`Cc: ${names(m.cc)}`}
                    </div>
                </div>
                <time class="ml-quiet ml-message-time">{longTime(m.received)}</time>
            </div>
            <div class="ml-message-files" x-wait={() => !m.attachments.length}>
                {m.attachments.map(a => (
                    <Chip key={a.name} icon={AttachIcon} clickable text={`${a.name} · ${fileSize(a.size)}`} onclick={() => toast.info(`${a.name} would be downloaded here.`, { title: 'Download' })} />
                ))}
            </div>
            <Markdown class="ml-message-body" text={() => m.body} />
            <div class="ml-quick-reply" x-wait={() => m.folder === 'sent' || m.folder === 'drafts' || m.folder === 'junk'}>
                <TextArea label={`Reply to ${m.from.name}`} labelMode="hidden" placeholder={`Reply to ${m.from.name}…`} autoGrow minRows={2} maxRows={8} stretch x-model={() => quick.text} />
                <Stack orientation="horizontal" gap="sm" justify="end">
                    <Button text="Open in a window" variant="ghost" size="sm" onclick={() => desk.reply(m, false)} />
                    <Button text="Send" variant="solid" tone="accent" size="sm" enabled={() => !!quick.text.trim()} onclick={sendQuick} />
                </Stack>
            </div>
        </article>
    );
}
