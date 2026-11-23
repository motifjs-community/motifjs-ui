import { reactive } from '@motifx/core';
import type { Problem } from './problem';

/** The problems of the solution's items, as the rules last found them; the Errors panel and the status bar show them. */
export class Problems {
    readonly list: Problem[] = reactive([]);

    get errors(): number {
        return this.list.filter((p) => p.severity === 'error').length;
    }

    get warnings(): number {
        return this.list.filter((p) => p.severity === 'warning').length;
    }

    /** The errors and the warnings of one item. */
    of(item: string): { errors: number; warnings: number } {
        const mine = this.list.filter((p) => p.item === item);
        return { errors: mine.filter((p) => p.severity === 'error').length, warnings: mine.filter((p) => p.severity === 'warning').length };
    }
}
