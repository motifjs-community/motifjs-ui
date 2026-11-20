import type { AvatarStatus } from '@motifx-community/ui';

/** A contact. The address book and the recipient fields read the same objects. */
export interface Person {
    id: number;
    name: string;
    email: string;
    phone: string;
    title: string;
    company: string;
    department: string;
    city: string;
    birthday: Date | null;
    notes: string;
    status: AvatarStatus;
    favorite: boolean;
    groups: string[];
}
