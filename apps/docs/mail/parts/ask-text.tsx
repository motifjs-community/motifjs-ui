import { reactive, type ComponentBase } from '@motifx/core';
import { Button, MxForm, Stack, TextBox } from '@motifx-community/ui';

/** Asks for a short text in a small modal window: the text, or `null` when the user cancels or leaves it empty. */
export async function askText(host: ComponentBase, title: string, label: string, value = ''): Promise<string | null> {
    const data = reactive({ text: value });
    const form = new MxForm({ title, width: '24rem' });
    let ok: Button | null = null;
    let cancel: Button | null = null;
    form.content = <TextBox label={label} x-model={() => data.text} stretch selectOnFocus />;
    form.footer = (
        <Stack orientation="horizontal" justify="end" gap="sm">
            <Button text="OK" variant="solid" tone="accent" ref={(c: Button) => (ok = c)} onclick={() => form.close('ok')} />
            <Button text="Cancel" ref={(c: Button) => (cancel = c)} onclick={() => form.close('cancel')} />
        </Stack>
    );
    form.acceptButton = ok;
    form.cancelButton = cancel;
    const result = await form.showDialog(host);
    const text = data.text.trim();
    return result === 'ok' && text ? text : null;
}
