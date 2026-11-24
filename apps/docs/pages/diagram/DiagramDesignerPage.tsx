import { ApiTable, Code, Example, Rich, Section } from '../../shared/doc';
import { sources } from '../../shared/sources';
import Designer from './examples/Designer';

const code = sources(import.meta.glob('./examples/*', { query: '?raw', import: 'default', eager: true }));

/** The lines of a text from the one `from` starts to the first one after it that is `to`, as the page shows a piece of an example. */
function piece(text: string, from: string, to: string): string {
    const lines = text.split(/\r?\n/);
    const start = lines.findIndex((line) => line.startsWith(from));
    const end = lines.findIndex((line, k) => k > start && line === to);
    if (start < 0 || end < 0) throw new Error(`docs: no piece from "${from}" to "${to}"`);
    const found = lines.slice(start, end + 1);
    const indent = Math.min(...found.filter((line) => line.trim()).map((line) => line.length - line.trimStart().length));
    return found.map((line) => line.slice(indent)).join('\n');
}

const [steps, flow, view] = code('DesignerSteps.ts', 'DesignerFlow.ts', 'Designer.tsx').map((file) => file.source);
const discount = piece(steps, 'const discount', '};');

const DEFINITION = `
{
  "format": "my-flow",
  "version": 1,
  "steps": [
    { "id": "orders1", "kind": "orders", "name": "Read orders", "settings": { "state": "open" } },
    { "id": "discount1", "kind": "discount", "name": "Discount", "settings": {
      "amount": { "version": 1, "source": "sum(steps.orders1.rows, r => r.total)", "root": { "kind": "call", "name": "sum", "args": [ … ] } },
      "percent": 10
    } }
  ],
  "transitions": [{ "from": "orders1", "to": "discount1" }]
}
`;

const PIECES = [
    ['cardKind, DiagramPort', '[Flow nodes](/diagram/flow)', 'The card of a step, its ports, its status.'],
    ['schemaItems', '[FormLayout: From a schema](/formlayout/schema)', 'The form of a step’s settings.'],
    ['jsonSchema', '[FormLayout: From a schema](/formlayout/schema#checks)', 'The check of the settings, in the page and on a server.'],
    ['ExpressionEditor', '[ExpressionEditor](/expressioneditor)', 'The editors of expressions and templates, with the names they read.'],
    ['expression', '[Expression language](/expressions)', 'Reading, checking and working out expressions; the types of what steps give.'],
    ['record, refresh, setNodeStatus', '[API reference](/diagram/api)', 'The history, drawing again, and the statuses of a run.'],
];

export default function DiagramDesignerPage() {
    return (
        <>
            <p class="lead">
                <Rich text="A small flow designer, from a kind of step to a run of the flow: its card, the form of its settings, the data it reads from the steps before it, the checks, the definition a server reads, and the run. The designer is on this page with its code, and each section below takes one piece of it." />
            </p>

            <Section anchor="designer" title="The designer">
                <p>
                    <Rich text="Select a step to set it up, add one after it, join the ports, and run the flow. Its code is three files: `DesignerSteps.ts` has the kinds of step, `DesignerFlow.ts` what the flow means, and `Designer.tsx` the view. Copy them, and write your own kinds." />
                </p>
                <Example stack files={code('Designer.tsx', 'DesignerFlow.ts', 'DesignerSteps.ts')}>
                    <Designer />
                </Example>
            </Section>

            <Section anchor="kind" title="A kind of step, from scratch">
                <p>
                    <Rich text="A kind is one object that says everything about its steps. `Discount` takes an amount and gives a smaller one; write it in this order." />
                </p>
                <h3>
                    <Rich text="1. Its settings" />
                </h3>
                <p>
                    <Rich text="The settings are a plain object, and its schema says what is in it. A value the user types is a type with its bounds and its default. A value that comes from the data is an expression (`x-editor: 'expression'`), and a text with data in it a template (`x-editor: 'template'`); `expect` is the type the value is wanted as." />
                </p>
                <Code code={piece(discount, '    settings: {', '    },')} />
                <h3>
                    <Rich text="2. What it gives" />
                </h3>
                <p>
                    <Rich text="The type of its result, as `expression.type` reads it. The steps after it read the result as `steps.discount1`; the type is what the editor offers and what the checks go by." />
                </p>
                <Code code={piece(discount, '    gives:', discount.split('\n').find((line) => line.startsWith('    line:'))!).split('\n')[0]} />
                <h3>
                    <Rich text="3. Its ports" />
                </h3>
                <p>
                    <Rich text="A way in and a way out, with one connection each. A kind that decides has two ways out with a `label`, such as Yes and No." />
                </p>
                <Code code={steps.split(/\r?\n/).filter((line) => /^const (IN|OUT):/.test(line)).join('\n')} />
                <h3>
                    <Rich text="4. Its work" />
                </h3>
                <p>
                    <Rich text="`run` is given the settings worked out: the expression is the number it gave. What it returns is of the type in `gives`. In the page the work is made up, so a run shows how the data goes; a server does the real work of the same kind." />
                </p>
                <Code code={piece(discount, '    run:', '    },')} />
                <h3>
                    <Rich text="5. The kind" />
                </h3>
                <p>
                    <Rich text="The whole kind, and its entry in `STEPS`. The toolbar, the card, the form, the names, the checks, the definition and the run all read `STEPS`, so a new kind needs nothing else." />
                </p>
                <Code code={`${discount}\n\n${steps.split(/\r?\n/).find((line) => line.startsWith('export const STEPS'))}`} />
            </Section>

            <Section anchor="card" title="Its card">
                <p>
                    <Rich text="`cardKind` makes the kind of the node: the header with the icon, the step’s name and the line under it, and a row for each port with a label. A node gives its kind’s name in `kind`, and keeps its settings with it." />
                </p>
                <Code code={piece(view, 'const kinds', '}')} />
            </Section>

            <Section anchor="form" title="Its form">
                <p>
                    <Rich text="`schemaItems` makes the form from the schema, on the settings of the step themselves: what is typed shows on the card with `refresh`. The names go to the editors as a function, so a connection drawn or taken away changes what they offer. When focus leaves the form, what changed becomes one step of the diagram’s history, and Ctrl+Z puts it back." />
                </p>
                <Code code={piece(view, '    const formOf', '    };')} />
            </Section>

            <Section anchor="data" title="The data of the other steps">
                <p>
                    <Rich text="A step reads only what has surely run before it. Here a step has one way in, so those are the steps on the way back; in a flow with branches, they are the steps every way to it passes, and in a loop there is also its item. The names and their types go to the editor, to the check and to the run alike." />
                </p>
                <Code code={`${piece(flow, 'export function stepsBefore', '}')}\n\n${piece(flow, 'export function namesOf', '}')}`} />
            </Section>

            <Section anchor="checks" title="Its checks">
                <p>
                    <Rich text="Three checks say whether the flow runs: the connections (a step nothing leads to), the settings against their schema with `jsonSchema.validate`, and the expressions against the names with `expression.check`. Each problem names its step, so a click can show it. `expressionProblemText` gives a problem in the kit’s language." />
                </p>
                <Code code={piece(flow, 'export function problemsOf', '}')} />
            </Section>

            <Section anchor="definition" title="The definition">
                <p>
                    <Rich text="The definition is what the flow does and nothing of how it looks: no places, no statuses. It carries a `format` and a `version`, so whatever reads it knows what it is. An expression is kept as its tree, which a server works out without reading the text again; its `source` opens it in the editor." />
                </p>
                <Code code={piece(flow, 'export function define', '}')} />
                <Code code={DEFINITION} />
                <ul>
                    <li>
                        <Rich text="A step’s `id` is the name the expressions read, so renaming a step changes its `name` and never its `id`." />
                    </li>
                    <li>
                        <Rich text="What is secret never enters the definition: a step names a connection, and the server knows its address and its password." />
                    </li>
                    <li>
                        <Rich text="Read again, the definition gives the same flow (`flowOf`), and its definition is the same; the layout places its steps." />
                    </li>
                </ul>
            </Section>

            <Section anchor="run" title="A run">
                <p>
                    <Rich text="The run works on the definition alone, as a server’s would. It goes from step to step along the transitions, works out the settings with what the steps before gave, and tells each step’s status, which the diagram shows. A step that fails keeps its reason in the status, and the run ends there." />
                </p>
                <Code code={piece(flow, 'export async function runFlow', '}')} />
            </Section>

            <Section anchor="more" title="From here">
                <p>
                    <Rich text="The automations of [FlowStudio](/showcase/flowstudio) are the same pieces on a larger scale: decisions and loops, connections by name, the query of a table diagram as a step, rules with their codes, a definition that is exported, and a run with sample rows." />
                </p>
                <ApiTable head={['Piece', 'Page', 'What it does here']} rows={PIECES} />
            </Section>
        </>
    );
}
