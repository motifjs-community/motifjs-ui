import { Component, FromService } from '@motifx/core';
import { t } from '../locale';
import { Output } from '../model/Output';

/** The Output panel: what the studio wrote, the newest last, each line with its time and its source. */
export class OutputPanel extends Component<HTMLDivElement> {
    private readonly output = FromService(Output)!;

    constructor() {
        super('div');
    }

    override onConfigured(): void {
        this.class.add('fs-pane');
        this.class.add('fs-output');
        this.attr.add({ role: 'log', 'aria-label': t('Output') });
    }

    override view() {
        return (
            <>
                <p class="fs-quiet fs-output__empty" x-display={() => !this.output.lines.length}>
                    {t('Nothing written yet.')}
                </p>
                {this.output.lines.map((line) => (
                    <div key={line.id} class="fs-output__line">
                        <span class="fs-output__time">{line.time}</span>
                        <span class="fs-output__source">{line.source}</span>
                        <span>{line.text}</span>
                    </div>
                ))}
            </>
        );
    }
}
