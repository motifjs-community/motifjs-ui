import type { FolderKind } from './folder-kind';

/** A folder of the folder pane. The unread count is kept by the mail model as messages change. */
export interface MailFolder {
    id: string;
    name: string;
    kind: FolderKind;
    parent: string | null;
    unread: number;
    total: number;
}
