import { Component, FromService } from '@motifx/core';
import { DataGrid, type GridColumn } from '@motifx-community/ui';
import { LANGUAGE, t } from '../locale';
import type { Problem } from '../model/problem';
import { Problems } from '../model/Problems';

/** The Errors panel: the problems the rules found in the solution's items, errors first. */
export class ErrorsPanel extends Component<HTMLDivElement> {
    private readonly problems = FromService(Problems)!;

    constructor() {
        super('div');
    }

    override onConfigured(): void {
        this.class.add('fs-pane');
        this.class.add('fs-errors');
    }

    override view() {
        return (
            <DataGrid<Problem>
                label={t('Errors')}
                rows={() => this.problems.list}
                rowKey="id"
                columns={this.columns()}
                locale={LANGUAGE}
                settings={{ selection: 'single', striped: true }}
            />
        );
    }

    private columns(): GridColumn<Problem>[] {
        return [
            { field: 'severity', title: t('Severity'), width: 100, cell: (ctx) => <span>{() => (ctx.row?.severity === 'error' ? t('Error') : t('Warning'))}</span> },
            { field: 'code', title: t('Code'), width: 80 },
            { field: 'text', title: t('Description'), flex: 1, width: 320 },
            { field: 'itemName', title: t('Document'), width: 180 }
        ];
    }
}
