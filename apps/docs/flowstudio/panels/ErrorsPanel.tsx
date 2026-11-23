import { Component, FromService, reactive } from '@motifx/core';
import { Button, DataGrid, type GridColumn } from '@motifx-community/ui';
import { glyphIcon } from '../icons';
import { LANGUAGE, countText, t } from '../locale';
import type { Problem } from '../model/problem';
import { Problems } from '../model/Problems';
import { Workspace } from '../Workspace';

/**
 * The Errors panel: the problems the rules found in the solution's items, errors first, the errors and the warnings
 * each shown or hidden. A double click on a row, or Enter on it, opens its document on what it is about.
 */
export class ErrorsPanel extends Component<HTMLDivElement> {
    private readonly problems = FromService(Problems)!;
    private readonly workspace = FromService(Workspace)!;
    private readonly state = reactive({ errors: true, warnings: true });
    private grid: DataGrid<Problem> | null = null;

    constructor() {
        super('div');
    }

    override onConfigured(): void {
        this.class.add('fs-pane');
        this.class.add('fs-errors');
        this.motif.on('keydown', (_: unknown, e: KeyboardEvent) => this.keyDown(e));
    }

    override view() {
        return (
            <>
                <div class="fs-errors__bar" role="toolbar" aria-label={t('Show')}>
                    <Button toggle size="sm" variant="ghost" icon={glyphIcon('danger')} text={() => countText(this.problems.errors, 'error')} x-model={() => this.state.errors} />
                    <Button toggle size="sm" variant="ghost" icon={glyphIcon('caution')} text={() => countText(this.problems.warnings, 'warning')} x-model={() => this.state.warnings} />
                </div>
                <DataGrid<Problem>
                    label={t('Errors')}
                    ref={(grid: DataGrid<Problem>) => (this.grid = grid)}
                    rows={() => this.problems.list.filter((p) => (p.severity === 'error' ? this.state.errors : this.state.warnings))}
                    rowKey="id"
                    columns={this.columns()}
                    locale={LANGUAGE}
                    settings={{ selection: 'single', striped: true }}
                    onRowDblClick={(e) => e.row && this.workspace.goTo(e.row)}
                />
            </>
        );
    }

    /** Enter on a row goes to its problem. */
    private keyDown(e: KeyboardEvent): void {
        if (e.key !== 'Enter' || !this.grid) return;
        const key = this.grid.focusedRowKey;
        const problem = this.problems.list.find((p) => p.id === key);
        if (!problem) return;
        e.preventDefault();
        this.workspace.goTo(problem);
    }

    private columns(): GridColumn<Problem>[] {
        return [
            {
                field: 'severity',
                title: t('Severity'),
                width: 110,
                cell: (ctx) => (
                    <span class="fs-severity" data-severity={() => ctx.row?.severity ?? ''}>
                        <span class="fs-severity__icon mx-glyph" data-icon={() => (ctx.row?.severity === 'error' ? 'danger' : 'caution')} aria-hidden="true" />
                        <span>{() => (ctx.row?.severity === 'error' ? t('Error') : t('Warning'))}</span>
                    </span>
                )
            },
            { field: 'code', title: t('Code'), width: 80 },
            { field: 'text', title: t('Description'), flex: 1, width: 360 },
            { field: 'itemName', title: t('Document'), width: 170 },
            { field: 'place', title: t('Where'), width: 200 }
        ];
    }
}
