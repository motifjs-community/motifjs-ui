import type { Importance } from './importance';
import type { MailAddress } from './mail-address';
import type { MailAttachment } from './mail-attachment';

/** A message. One reactive object per message for the life of the app: the list, the reading pane and the folder counts read the same one. */
export interface MailMessage {
    id: number;
    folder: string;
    from: MailAddress;
    to: MailAddress[];
    cc: MailAddress[];
    subject: string;
    /** Markdown. */
    body: string;
    received: Date;
    read: boolean;
    flagged: boolean;
    pinned: boolean;
    importance: Importance;
    categories: string[];
    attachments: MailAttachment[];
}
