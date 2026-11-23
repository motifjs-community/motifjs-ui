import type { ComponentBase } from '@motifx/core';
import { Button, MxForm, Stack } from '@motifx-community/ui';
import { t } from '../locale';

/** A question of a run, open until it is answered or the run stops: `close` takes it away unanswered. */
export interface WayQuestion {
    /** The index of the way chosen, or `null` when the user stops the run. */
    readonly answer: Promise<number | null>;
    close(): void;
}

/**
 * Asks which way a run goes on from a step, in a small modal window: a button for each way (`ways`, their words) and
 * Stop, which Escape presses too. No way is the default, so Enter picks only the button it stands on.
 */
export function askWay(host: ComponentBase, title: string, ways: readonly string[]): WayQuestion {
    const form = new MxForm({ title, width: '26rem' });
    let stop: Button | null = null;
    form.content = <p class="fs-ask-way">{t('Which way does the run go on?')}</p>;
    form.footer = (
        <Stack orientation="horizontal" justify="end" gap="sm">
            {ways.map((text, k) => (
                <Button key={k} text={text} onclick={() => form.close(`way-${k}`)} />
            ))}
            <Button text={t('Stop')} ref={(c: Button) => (stop = c)} onclick={() => form.close('cancel')} />
        </Stack>
    );
    form.cancelButton = stop;
    const answer = form.showDialog(host).then((result) => (result.startsWith('way-') ? Number(result.slice(4)) : null));
    return { answer, close: () => form.close('cancel') };
}
