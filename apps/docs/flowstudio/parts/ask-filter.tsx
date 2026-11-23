import { reactive, type ComponentBase } from '@motifx/core';
import type { data } from '@motifx-community/data';
import { Button, FilterBuilder, MxForm, Stack, TextBox, type FilterBuilderCustomOperation, type FilterBuilderDataType, type FilterBuilderField } from '@motifx-community/ui';
import { LANGUAGE, t } from '../locale';
import type { TableNode } from '../model/table-node';
import { fieldKey, summaryKey, type TablesQuery } from '../model/tables-query';
import { sqlType, tableName } from '../sql/schema-script';
import { parameterOf, summarized } from '../sql/select-query';

/** How the filter compares the values of a column, by the column's type. */
function dataTypeOf(type: string | undefined): FilterBuilderDataType {
    const name = sqlType(type)?.name;
    if (name === 'int' || name === 'bigint' || name === 'decimal') return 'number';
    if (name === 'boolean') return 'boolean';
    if (name === 'date') return 'date';
    if (name === 'timestamp') return 'datetime';
    return 'string';
}

const SUMMARIES: Record<string, () => string> = {
    count: () => t('Count of {column}'),
    sum: () => t('Sum of {column}'),
    avg: () => t('Average of {column}'),
    min: () => t('Smallest {column}'),
    max: () => t('Largest {column}')
};

/** A condition whose value is given when the query runs: `= @name`, kept as `{ parameter: name }`. */
const PARAMETER: FilterBuilderCustomOperation = {
    name: 'parameter',
    caption: () => t('Is the parameter'),
    dataTypes: ['string', 'number', 'date', 'datetime', 'boolean'],
    customizeText: (info) => `@${String(info.value ?? '')}`,
    editor: (ctx) => {
        const box = new TextBox({ label: t('Parameter'), labelMode: 'hidden', size: 'sm', prefix: '@', value: typeof ctx.value === 'string' ? ctx.value : '' });
        box.onValueChanged((e) => ctx.setValue(String(e.value ?? '').trim().replace(/^@/, '')));
        return box;
    },
    calculateFilterExpression: (value, field) => (typeof value === 'string' && value ? { field: field.dataField, op: '=', value: { parameter: value } } : null),
    readFilterExpression: (e) => {
        const name = 'field' in e && e.op === '=' ? parameterOf(e.value) : null;
        return name !== null && 'field' in e ? { field: e.field, value: name } : null;
    }
};

/** The columns of every table, named by their table. */
function columnFields(tables: readonly TableNode[]): FilterBuilderField[] {
    return tables.flatMap((table) => table.columns.map((column) => ({ dataField: fieldKey(table.id, column.name), caption: `${tableName(table)}.${column.name}`, dataType: dataTypeOf(column.type) })));
}

/** The summaries of the columns summed up: a count, a sum and an average are numbers, the smallest and the largest of the column's type. */
function summaryFields(tables: readonly TableNode[]): FilterBuilderField[] {
    return tables.flatMap((table) =>
        table.columns.filter(summarized).map((column) => {
            const summary = column.query!.summary!;
            const type: FilterBuilderDataType = summary === 'count' || summary === 'sum' || summary === 'avg' ? 'number' : dataTypeOf(column.type);
            return { dataField: summaryKey(summary, table.id, column.name), caption: SUMMARIES[summary]().replace('{column}', `${tableName(table)}.${column.name}`), dataType: type };
        })
    );
}

const copy = (filter: data.FilterExpression | null | undefined) => (filter ? (JSON.parse(JSON.stringify(filter)) as data.FilterExpression) : null);

/**
 * Asks for the rows the query of a diagram of tables takes, in a modal window: its rows (`WHERE`) by the columns of
 * `tables`, and, once a column is summed up, its groups (`HAVING`) by those summaries. The filters chosen, or `null` when
 * the user cancels. Enter in a field of a condition is the field's: the window closes with its buttons, or Escape.
 */
export async function askFilter(host: ComponentBase, tables: readonly TableNode[], query: TablesQuery): Promise<TablesQuery | null> {
    const s = reactive({ where: copy(query.where), having: copy(query.having) });
    const summaries = summaryFields(tables);
    const form = new MxForm({ title: t('Filter the query'), width: '52rem', resizable: true });
    let cancel: Button | null = null;
    form.content = (
        <Stack class="fs-filter" gap="md">
            <p class="fs-quiet">{t('The rows the query takes: conditions on the columns of the tables, and on the summaries of the groups. A condition can wait for a parameter, given when the query runs.')}</p>
            <section>
                <h4 class="fs-properties__subtitle">{t('Rows (WHERE)')}</h4>
                <FilterBuilder label={t('Rows (WHERE)')} locale={LANGUAGE} fields={columnFields(tables)} customOperations={[PARAMETER]} x-model={() => s.where} />
            </section>
            <section x-display={() => summaries.length > 0}>
                <h4 class="fs-properties__subtitle">{t('Groups (HAVING)')}</h4>
                <FilterBuilder label={t('Groups (HAVING)')} locale={LANGUAGE} fields={summaries} customOperations={[PARAMETER]} x-model={() => s.having} />
            </section>
        </Stack>
    );
    form.footer = (
        <Stack orientation="horizontal" justify="end" gap="sm">
            <Button text={t('OK')} variant="solid" tone="accent" onclick={() => form.close('ok')} />
            <Button text={t('Cancel')} ref={(c: Button) => (cancel = c)} onclick={() => form.close('cancel')} />
        </Stack>
    );
    form.cancelButton = cancel;
    const result = await form.showDialog(host);
    return result === 'ok' ? { where: s.where ?? null, having: s.having ?? null } : null;
}
