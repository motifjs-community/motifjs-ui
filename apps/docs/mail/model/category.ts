import type { ChipTone } from '@motifx-community/ui';

/** A colored label given to messages, events and tasks. */
export interface Category {
    key: string;
    name: string;
    tone: ChipTone;
}
