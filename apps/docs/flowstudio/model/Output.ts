import { reactive } from '@motifx/core';
import { LANGUAGE } from '../locale';

/** A line of the Output panel. */
export interface OutputLine {
    id: number;
    time: string;
    source: string;
    text: string;
}

const CLOCK = new Intl.DateTimeFormat(LANGUAGE, { hour: '2-digit', minute: '2-digit', second: '2-digit' });

/** What the studio writes as it works: opening and saving now, running and making SQL later. */
export class Output {
    readonly lines: OutputLine[] = reactive([]);
    private next = 1;

    write(source: string, text: string): void {
        this.lines.push({ id: this.next++, time: CLOCK.format(new Date()), source, text });
    }

    clear(): void {
        this.lines.splice(0);
    }
}
