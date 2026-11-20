import type { ComposeMode } from './compose-mode';
import type { Importance } from './importance';
import type { MailAttachment } from './mail-attachment';

/** A message being written. `to` and `cc` hold addresses; `source` is the message answered or forwarded, or the saved draft opened again. */
export interface Draft {
    id: number;
    mode: ComposeMode;
    to: string[];
    cc: string[];
    subject: string;
    body: string;
    importance: Importance;
    attachments: MailAttachment[];
    source: number | null;
}
