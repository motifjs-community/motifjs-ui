import { Avatar, Chip } from '@motifx-community/ui';
import { AttachIcon, FlagFilledIcon, ImportantIcon, glyphIcon } from '../icons';
import type { MailMessage } from '../model/mail-message';
import type { MailModel } from '../model/MailModel';
import { shortTime } from './when';

/** The first words of a message, without its markdown. */
function preview(body: string): string {
    return body
        .replace(/^\s*(?:[-*>#]+|\d+\.)\s+/gm, '')
        .replace(/[*_`|#>]+/g, ' ')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, 140);
}

const Pin = glyphIcon('pin');

/** A message in the list: who, when, the subject, the first words and its marks. Each field follows the message. */
export function MessageRow(props: { message: MailMessage; model: MailModel }) {
    const m = props.message;
    const model = props.model;
    const peer = () => model.peerOf(m);
    return (
        <div class="ml-row" data-unread={() => String(!m.read)}>
            <Avatar name={() => peer().name} size="sm" tone="auto" />
            <div class="ml-row-main">
                <div class="ml-row-line">
                    <span class="ml-row-from">{() => (m.folder === 'sent' || m.folder === 'drafts' ? `To: ${peer().name}` : peer().name)}</span>
                    <span class="ml-row-marks">
                        <span class="ml-mark ml-mark--important" x-wait={() => m.importance !== 'high'} title="High importance">
                            <ImportantIcon />
                        </span>
                        <span class="ml-mark" x-wait={() => !m.attachments.length} title="Has files">
                            <AttachIcon />
                        </span>
                        <span class="ml-mark ml-mark--flag" x-wait={() => !m.flagged} title="Flagged">
                            <FlagFilledIcon />
                        </span>
                        <span class="ml-mark" x-wait={() => !m.pinned} title="Pinned">
                            <Pin />
                        </span>
                    </span>
                    <time class="ml-row-time">{() => shortTime(m.received)}</time>
                </div>
                <div class="ml-row-subject">{() => m.subject || '(no subject)'}</div>
                <div class="ml-row-preview" x-wait={() => !model.state.preview}>
                    {() => preview(m.body)}
                </div>
                <div class="ml-row-cats" x-wait={() => !m.categories.length}>
                    {m.categories.map(key => (
                        <Chip key={key} size="sm" text={model.categoryOf(key)?.name ?? key} tone={model.categoryOf(key)?.tone ?? 'standard'} />
                    ))}
                </div>
            </div>
        </div>
    );
}
