import { Component, FromService, untracked } from '@motifx/core';
import { t } from '../locale';
import { Output } from '../model/Output';

/** How near the end the panel stands to follow the new lines, in pixels. */
const NEAR = 24;

/**
 * The Output panel: what the studio wrote, the newest last, each line with its time and its source. It follows the new
 * lines while it stands at the end, and stays where the user scrolled it to.
 */
export class OutputPanel extends Component<HTMLDivElement> {
    private readonly output = FromService(Output)!;
    /** Whether it stands at the end, where the user leaves it. */
    private atEnd = true;

    constructor() {
        super('div');
    }

    override onConfigured(): void {
        this.class.add('fs-pane');
        this.class.add('fs-output');
        // The keys scroll it.
        this.attr.add({ role: 'log', 'aria-label': t('Output'), tabindex: 0 });
    }

    override onBuilt(): void {
        const pane = this.element;
        const follow = () => {
            if (this.atEnd && pane.clientHeight) pane.scrollTo({ top: pane.scrollHeight });
        };
        // A pane hidden behind another one has no size, and scrolls nowhere.
        this.motif.on('scroll', () => {
            if (pane.clientHeight) this.atEnd = pane.scrollHeight - pane.scrollTop - pane.clientHeight <= NEAR;
        });
        this.bindings.watch(() => {
            void this.output.lines.length;
            untracked(() => queueMicrotask(follow));
        });
        const size = new ResizeObserver(follow);
        size.observe(pane);
        this.motif.setDisposable(() => size.disconnect());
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
                        <span class="fs-output__text">{line.text}</span>
                    </div>
                ))}
            </>
        );
    }
}
