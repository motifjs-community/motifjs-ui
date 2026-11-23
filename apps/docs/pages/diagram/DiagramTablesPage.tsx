import { ApiTable, Example, Rich, Section } from '../../shared/doc';
import { sources } from '../../shared/sources';
import Classes from './examples/Classes';
import Tables from './examples/Tables';

const code = sources(import.meta.glob('./examples/*', { query: '?raw', import: 'default', eager: true }));

const MARKERS = [
    ['`one`', 'Two bars: exactly one row.'],
    ['`many`', 'A crow’s foot: many rows.'],
    ['`zero-or-one`', 'A ring and a bar: no row or one.'],
    ['`one-or-many`', 'A bar and a crow’s foot: one row or more.'],
    ['`zero-or-many`', 'A ring and a crow’s foot: any number of rows.'],
    ['`triangle-open`', 'An open triangle at the class inherited from, or the interface realized.'],
    ['`diamond`', 'A filled diamond at the whole of a composition: its parts go with it.'],
    ['`diamond-open`', 'An open diamond at the whole of an aggregation: its parts live on their own.'],
    ['`arrow`, `arrow-open`, `circle`, `none`', 'The marks of a flow, also for the way an association is read.'],
];

export default function DiagramTablesPage() {
    return (
        <>
            <p class="lead">
                <Rich text="Table (entity relationship) and class diagrams with the built-in `table` and `class` kinds, the marks their connections end with, and texts at the ends of a connection." />
            </p>

            <Section anchor="tables" title="Table diagrams">
                <p>
                    <Rich text="A node of the `table` kind shows its name and a row for each of its `columns`, with its type and its key: `primaryKey`, `foreignKey` or `unique`. Each column has a port named by the column beside its row, on the left and on the right; a connection takes the side that faces its other end, and names the column in `sourcePort` or `targetPort`. The user relates two columns by dragging from one to the other." />
                </p>
                <p>
                    <Rich text="Rows are matched by the column’s name, so changing `columns` in place and calling `refresh()` keeps the rows and connections that stay. The button in the header collapses a table to its name." />
                </p>
                <Example stack files={code('Tables.tsx')}>
                    <Tables />
                </Example>
            </Section>

            <Section anchor="classes" title="Class diagrams">
                <p>
                    <Rich text="A node of the `class` kind shows its `stereotype` between guillemets over its name, which slants when the class is `abstract`, and its `attributes` and `methods` in two compartments. Each member shows who sees it (`+` public, `-` private, `#` protected, `~` package), its name and its type; a `static` member is underlined and an `abstract` one slants. A class has a port in the middle of each side that connections start and end at, and the button in its header hides its compartments." />
                </p>
                <p>
                    <Rich text="`sourceLabel` and `targetLabel` write a text at each end of a connection, beside the line by the node, such as how many objects the end takes." />
                </p>
                <Example stack files={code('Classes.tsx')}>
                    <Classes />
                </Example>
            </Section>

            <Section anchor="markers" title="Marks">
                <p>
                    <Rich text="`sourceMarker` and `targetMarker` take these marks besides those of a flow. The line stops at the back of a shape that is filled over it or open inside; a crow’s foot stands on a line that reaches the node." />
                </p>
                <ApiTable head={['Mark', 'Meaning']} rows={MARKERS} />
            </Section>
        </>
    );
}
