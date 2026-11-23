import { Component, FromService } from '@motifx/core';
import { t } from '../locale';
import { Workspace } from '../Workspace';

/** The Properties panel: the document's name and description now; the fields of what is selected come with the designers. */
export class PropertiesPanel extends Component<HTMLDivElement> {
    private readonly workspace = FromService(Workspace)!;

    constructor() {
        super('div');
    }

    override onConfigured(): void {
        this.class.add('fs-pane');
        this.class.add('fs-pane--padded');
    }

    override view() {
        const item = () => this.workspace.active?.item ?? null;
        return (
            <>
                <p class="fs-quiet" x-display={() => !item()}>
                    {t('Open a workflow or a table diagram to see its properties.')}
                </p>
                <dl class="fs-facts" x-wait={() => !item()}>
                    <dt>{t('Name')}</dt>
                    <dd>{() => item()?.name ?? ''}</dd>
                    <dt>{t('Kind')}</dt>
                    <dd>{() => (item()?.kind === 'workflow' ? t('Workflow') : t('Table diagram'))}</dd>
                    <dt>{t('Description')}</dt>
                    <dd>{() => item()?.description || t('None')}</dd>
                </dl>
            </>
        );
    }
}
