import { reactive, type ComponentBase } from '@motifx/core';
import { Button, MxForm, Stack, TextBox } from '@motifx-community/ui';
import { t } from '../locale';

/**
 * Asks for a name in a small modal window, saying at once why one cannot be used (`problem`): the name, or `null` when
 * the user cancels.
 */
export async function askName(host: ComponentBase, title: string, value: string, problem: (name: string) => string | null): Promise<string | null> {
    const data = reactive({ text: value });
    const form = new MxForm({ title, width: '24rem' });
    let ok: Button | null = null;
    let cancel: Button | null = null;
    const error = () => {
        const said = problem(data.text);
        return said ? t(said) : null;
    };
    form.content = <TextBox label={t('Name')} x-model={() => data.text} error={error} stretch selectOnFocus />;
    form.footer = (
        <Stack orientation="horizontal" justify="end" gap="sm">
            <Button text={t('OK')} variant="solid" tone="accent" disabled={() => !!error()} ref={(c: Button) => (ok = c)} onclick={() => form.close('ok')} />
            <Button text={t('Cancel')} ref={(c: Button) => (cancel = c)} onclick={() => form.close('cancel')} />
        </Stack>
    );
    form.acceptButton = ok;
    form.cancelButton = cancel;
    const result = await form.showDialog(host);
    return result === 'ok' && !error() ? data.text.trim() : null;
}
