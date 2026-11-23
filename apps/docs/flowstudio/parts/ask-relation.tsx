import { reactive, type ComponentBase } from '@motifx/core';
import { Button, DropDown, MxForm, Stack } from '@motifx-community/ui';
import type { ManySide, RelationSpec } from '../documents/tables';
import { t } from '../locale';
import type { TableNode } from '../model/table-node';

/** The ways the side of a foreign key may take rows, as a person reads them. */
export function manySides(): { value: ManySide; text: string }[] {
    return [
        { value: 'zero-or-many', text: t('Zero or many') },
        { value: 'one-or-many', text: t('One or many') },
        { value: 'zero-or-one', text: t('Zero or one') },
        { value: 'one', text: t('Exactly one') }
    ];
}

/**
 * Asks for a relation in a small modal window: a column of a table (its foreign key), the key of a table it names, and
 * how many rows the first side takes; `problem` says at once why a choice cannot be added. The relation, or `null`
 * when the user cancels.
 */
export async function askRelation(host: ComponentBase, tables: readonly TableNode[], from: string | null, problem: (spec: RelationSpec) => string | null): Promise<RelationSpec | null> {
    const first = tables.find((table) => table.id === from) ?? tables[0];
    const keyOf = (id: string) => tables.find((table) => table.id === id)?.columns.find((c) => c.primaryKey)?.name ?? '';
    // The first relation not made yet: a column that is no key of its table, to the key of another table.
    const columnsFirst = [...(first?.columns.filter((c) => !c.primaryKey) ?? []), ...(first?.columns.filter((c) => c.primaryKey) ?? [])];
    const others = tables.filter((table) => table !== first);
    const fresh = columnsFirst
        .flatMap((column) => others.map((other): RelationSpec => ({ source: first.id, sourceColumn: column.name, target: other.id, targetColumn: keyOf(other.id), many: 'zero-or-many' })))
        .find((candidate) => !problem(candidate));
    const other = others[0] ?? first;
    const spec = reactive<RelationSpec>(fresh ?? { source: first?.id ?? '', sourceColumn: columnsFirst[0]?.name ?? '', target: other?.id ?? '', targetColumn: keyOf(other?.id ?? ''), many: 'zero-or-many' });
    const columns = (id: string) => (tables.find((table) => table.id === id)?.columns ?? []).map((c) => ({ value: c.name, text: `${c.name}  ${c.type ?? ''}`.trim() }));
    const tableItems = tables.map((table) => ({ value: table.id, text: table.text ?? table.id }));
    const said = () => {
        const why = problem({ ...spec });
        return why ? t(why) : null;
    };
    const form = new MxForm({ title: t('Add a relation'), width: '28rem' });
    let ok: Button | null = null;
    let cancel: Button | null = null;
    form.content = (
        <Stack gap="md">
            <Stack orientation="horizontal" gap="sm">
                <DropDown
                    label={t('From table')}
                    items={tableItems}
                    textField="text"
                    valueField="value"
                    x-model={() => spec.source}
                    onValueChanged={(e) => e.byUser && (spec.sourceColumn = columns(String(e.value))[0]?.value ?? '')}
                    stretch
                />
                <DropDown label={t('Its column')} items={() => columns(spec.source)} textField="text" valueField="value" x-model={() => spec.sourceColumn} stretch />
            </Stack>
            <Stack orientation="horizontal" gap="sm">
                <DropDown
                    label={t('To table')}
                    items={tableItems}
                    textField="text"
                    valueField="value"
                    x-model={() => spec.target}
                    onValueChanged={(e) => e.byUser && (spec.targetColumn = keyOf(String(e.value)))}
                    stretch
                />
                <DropDown label={t('Its key')} items={() => columns(spec.target)} textField="text" valueField="value" x-model={() => spec.targetColumn} stretch />
            </Stack>
            <DropDown label={t('Rows on the first side')} items={manySides()} textField="text" valueField="value" x-model={() => spec.many} stretch />
            <p class="fs-form-problem" x-display={() => !!said()}>
                {() => said() ?? ''}
            </p>
        </Stack>
    );
    form.footer = (
        <Stack orientation="horizontal" justify="end" gap="sm">
            <Button text={t('Add')} variant="solid" tone="accent" disabled={() => !!said()} ref={(c: Button) => (ok = c)} onclick={() => form.close('ok')} />
            <Button text={t('Cancel')} ref={(c: Button) => (cancel = c)} onclick={() => form.close('cancel')} />
        </Stack>
    );
    form.acceptButton = ok;
    form.cancelButton = cancel;
    const result = await form.showDialog(host);
    return result === 'ok' && !said() ? { ...spec } : null;
}
