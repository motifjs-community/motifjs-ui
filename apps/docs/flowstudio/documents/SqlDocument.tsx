import { Component, reactive, untracked } from '@motifx/core';
import { Button, ButtonGroup, Stack } from '@motifx-community/ui';
import { saveFile } from '../files';
import { glyphIcon } from '../icons';
import { t } from '../locale';
import type { SqlScript } from '../sql/sql-ast';
import { writeSql } from '../sql/write-sql';

/** What the document shows: the query or the schema in SQL to read, or the tree a system writes its own SQL from. */
type SqlView = 'query' | 'schema' | 'ast';

/**
 * The SQL of a diagram of tables, which is read and not edited: its query or its schema in ANSI SQL, or the tree they are
 * written from (see `SqlScript`), each copied or saved as a file. Made again, it shows the new script in place.
 */
export class SqlDocument extends Component<HTMLDivElement> {
    readonly state: { script: SqlScript; view: SqlView };
    private readonly said: (text: string) => void;

    /** `said` hears what the document did, for Output. */
    constructor(script: SqlScript, said: (text: string) => void) {
        super('div');
        this.state = reactive({ script, view: 'query' as SqlView });
        this.said = said;
    }

    override onConfigured(): void {
        this.class.add('fs-sql');
    }

    /** What it shows now, as text; `null` for the query of a diagram with none. */
    get text(): string | null {
        const script = this.state.script;
        const view = this.state.view;
        // A script is made anew each time and never changed in place: its parts are read without following them.
        return untracked(() => (view === 'ast' ? `${JSON.stringify(script, null, 2)}\n` : writeSql(script, view)));
    }

    /** The name of the file it is saved as. */
    get fileName(): string {
        const name = this.state.script.name;
        return { query: `${name}.sql`, schema: `${name}.schema.sql`, ast: `${name}.ast.json` }[this.state.view];
    }

    override view() {
        const views = [
            { value: 'query', text: t('Query'), hint: t('The SELECT of the columns ticked, in ANSI SQL') },
            { value: 'schema', text: t('Schema'), hint: t('The CREATE TABLE of the tables, in ANSI SQL') },
            { value: 'ast', text: t('AST (JSON)'), hint: t('The SQL as a tree, which a server writes in the SQL of its own database') }
        ];
        return (
            <>
                <Stack class="fs-sql__bar" orientation="horizontal" gap="sm" align="center">
                    <ButtonGroup label={t('Show')} size="sm" selection="single" items={views} x-model={() => this.state.view} />
                    <span class="fs-sql__end" />
                    <Button text={t('Copy')} size="sm" icon={glyphIcon('copy')} disabled={() => this.text === null} onclick={() => this.copy()} />
                    <Button text={t('Save as file')} size="sm" icon={glyphIcon('save')} disabled={() => this.text === null} onclick={() => this.save()} />
                </Stack>
                <pre class="fs-sql__code" tabindex="0" aria-label={() => this.fileName} x-display={() => this.text !== null}>
                    {() => this.text ?? ''}
                </pre>
                <p class="fs-quiet fs-sql__none" x-display={() => this.text === null}>
                    {t('No column is in a query yet: tick the columns in the tables, or in Properties, and make the SQL again.')}
                </p>
            </>
        );
    }

    private copy(): void {
        const name = this.fileName;
        const text = this.text;
        if (text === null) return;
        void navigator.clipboard.writeText(text).then(
            () => this.said(t('Copied {name}.', { name })),
            () => this.said(t('{name} could not be copied: the page may not use the clipboard.', { name }))
        );
    }

    private save(): void {
        const text = this.text;
        if (text === null) return;
        saveFile(this.fileName, text, this.state.view === 'ast' ? 'application/json' : 'application/sql');
        this.said(t('Saved {name} as a file.', { name: this.fileName }));
    }
}
