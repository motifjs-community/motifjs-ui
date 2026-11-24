import { tx } from '../../../app/texts';
import { Rich, Section } from '../../../shared/doc';
import shot from './flowstudio-app.png';

const APP = '/flowstudio/';
const ALT = 'FlowStudio: the ribbon with the Design tab of an automation, the solution tree, the Shipment check automation after a run with the status of each step, the Output with the emails it wrote, and the Properties of its email step.';

const AREAS = [
    ['Solutions', 'A tree of the workflows, the table diagrams and the automations, with a search box, a context menu (Open, Rename, Duplicate, Delete, New) and the number of problems of each item. A double click or Enter opens an item in a document.'],
    ['Workflows', 'Five kinds of step (Start, Task, Decision, Wait, End), added from the Toolbox or the ribbon and joined by connections. The name of a step, who does it and how long it takes, and the labels of the ways out of a decision are edited in Properties; every change is a step that Ctrl+Z undoes.'],
    ['Table diagrams', 'Tables with their columns and keys, and relations from a foreign key to the key it names. A box before each column puts it in the query; Properties edits a table, a column, what the column does in the query, and how a relation joins. Filter opens a window to choose the rows the query takes: conditions in groups of and, or and not, on the columns and on the summaries, and parameters given when it runs.'],
    ['Automations', 'Eight kinds of step: a timer, the query of a table diagram, an HTTP request, an email, a decision, a variable, a loop and an end. A step’s settings are a form made from its schema; a value from the steps before it is an expression, a text with data in it a template, and the editor offers only what has surely run. Connections are names alone, whose addresses and secrets a server knows.'],
    ['Validation', 'The rules of workflows, tables and automations are checked a moment after each change. The Errors panel lists the errors and warnings, the tree and the status bar count them, and a double click or Enter goes to what a problem is about.'],
    ['Run', 'Run (F5) goes through a workflow by itself, Step (F10) one step at a time, and Stop (Shift+F5) ends it. A decision asks which way to go; the step the run stands on and those it passed are marked, and every step is written to Output. While it runs, the workflow is read-only.'],
    ['Automation runs', 'An automation runs in the page, on its definition alone: the timer starts it at once, a query gives sample rows, an HTTP request its sample answer, and an email is written to Output. Each step shows its status, and Properties what it was last given and what it gave; they stay until the automation changes or Clear takes them away.'],
    ['SQL', 'Generate SQL makes the schema of a table diagram (`CREATE TABLE`) and its query (`SELECT` with its joins, `WHERE`, `GROUP BY`, `HAVING` and `ORDER BY`), and their AST: a tree in JSON that a server writes in the SQL of its own database.'],
    ['Definition', 'Export definition saves what an automation does as JSON, without its look: the steps and their settings with the expressions as trees, the SQL trees of its queries, the transitions, the variables and the connections by name. Opened again, it gives the same automation.'],
    ['Files', 'An item or the whole solution is exported as a FlowStudio file (JSON) and opened again; a diagram is exported as an SVG or a PNG picture. Changes not saved yet are kept as drafts, and Reset demos goes back to the start.'],
    ['Language and look', 'The studio follows the language of this site, English or Turkish. The View tab switches the theme, the density and the design language.']
];

const RIBBON = [
    ['Commands of the active document', 'The ribbon works on the document in front, wherever focus is: the commands of the diagram (undo, the clipboard, zoom, layout, alignment) are passed to it, and a command it cannot run now is off.'],
    ['Contextual tabs', 'Workflow Tools, Table Tools and Automation Tools appear in the context color with the kind of the active document: the steps and tables to insert, Lines, Arrange, and Run, SQL or Definition.'],
    ['Galleries and toggles', 'The shapes of the lines and the design languages are galleries; the panels, the map, the grid, the theme and the density are toggles.'],
    ['File menu', 'New, Open, Save and Save all, a page to export from, Reset demos, the keyboard shortcuts and About.'],
    ['Quick commands and keys', 'Save, Undo and Redo stand before the tabs. Alt shows the key of each tab and command.']
];

const PARTS = [
    ['Services', '`Solution`, `Workspace`, `Problems`, `Output`, `Runner` and `Look` are singletons of the dependency injection; the panels and the ribbon read them and call them.'],
    ['Documents', '`TabDocumentManager` holds the documents and the docked panels. Its layout is saved when the page closes and restored with the documents it names.'],
    ['Commands', 'The studio adds its commands with `commands.add`, held to the studio, with their keys; the diagram commands the ribbon names are passed to the active document.'],
    ['Diagram', 'The steps of a workflow are node kinds of the studio, and those of an automation are made from the kit’s card with `cardKind`. A change made in Properties becomes a step of the diagram’s history through `record`, a document that runs is `readOnly` and shows the `status` of its steps, and the boxes of the query are the `checkable` columns of the table kind.'],
    ['Automations', 'A kind of step is one object: its ports, the schema of its settings, the type of what it gives. `schemaItems` makes the form, `jsonSchema` checks the settings and `expression` the expressions; the guide [Build your own flow designer](/diagram/designer) builds a small one from scratch.'],
    ['Rules, run, SQL and definition', 'The rules, the runs, the SQL and the definition are plain TypeScript modules with unit tests. The SQL is built as an AST first, and the ANSI SQL is written from it; an automation’s run works on its definition alone.'],
    ['Components', '`RibbonMenu`, `AppMenu`, `TabDocumentManager`, `TreeView`, `Diagram`, `DataGrid`, `FormLayout`, `ExpressionEditor`, `FilterBuilder`, `ListBox`, `TextBox`, `TextArea`, `NumberBox`, `ComboBox`, `DropDown`, `CheckBox`, `ButtonGroup`, `Badge`, `MxForm`, `messageBox`, `confirm`, `ShortcutEditor` and `attachContextMenu`.']
];

const KEYS = [
    ['F5, F10, Shift+F5', 'Run, Step and Stop.'],
    ['Ctrl+S, Ctrl+Shift+S', 'Save the active document; save all of them.'],
    ['Ctrl+O', 'Open a FlowStudio file, or the definition of an automation.'],
    ['Ctrl+Alt+N', 'A new workflow.'],
    ['Ctrl+Alt+W', 'Close the active document.'],
    ['Alt', 'The keys of the ribbon.'],
    ['The diagram’s keys', 'The arrows go from node to node, Enter connects, Ctrl and an arrow moves, and Delete, Ctrl+Z, Ctrl+Y, Ctrl+C, Ctrl+V, Ctrl+D and Ctrl+A work on the selection.']
];

/** A table of texts, every cell in the reader's language: unlike an API table, its first column names no code. */
function TextTable(props: { head: string[]; rows: string[][] }) {
    return (
        <div class="table-scroll" tabindex="0">
            <table class="token-table api-table">
                <thead>
                    <tr>
                        {props.head.map((head) => (
                            <th key={head}>{() => tx(head)}</th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {props.rows.map((row) => (
                        <tr key={row[0]}>
                            {row.map((cell, k) => (
                                <td key={k}>
                                    <Rich text={cell} />
                                </td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

/** FlowStudio: a screenshot, what it does and how it is built, and the link that opens it on a page of its own. */
export default function FlowStudioShowcasePage() {
    return (
        <>
            <p class="lead">
                <Rich text='A studio for workflows, database tables and automations, built with the kit as a standalone MotifJS application: a ribbon whose commands work on the active document, documents with panels docked around them, a solution tree and diagrams. Workflows are checked and run, table diagrams give their SQL, and automations run in the page and give the definition a server runs. What is opened, changed and saved stays in the browser; every workflow, table and automation is made up.' />
            </p>
            <a class="showcase-shot" href={APP} target="_blank" rel="noopener">
                <img src={shot} width="1600" height="960" alt={() => tx(ALT)} />
            </a>
            <p>
                <a class="showcase-open" href={APP} target="_blank" rel="noopener">
                    <Rich text='Open FlowStudio' />
                </a>
            </p>
            <Section anchor="what" title="What it does">
                <TextTable head={['Part', 'What']} rows={AREAS} />
            </Section>
            <Section anchor="ribbon" title="The ribbon">
                <TextTable head={['Feature', 'In the studio']} rows={RIBBON} />
            </Section>
            <Section anchor="parts" title="How it is built">
                <TextTable head={['Part', 'How']} rows={PARTS} />
            </Section>
            <Section anchor="keys" title="Keys">
                <TextTable head={['Keys', 'What they do']} rows={KEYS} />
            </Section>
        </>
    );
}
