import { Code, Example, Rich, Section } from '../../shared/doc';
import { sources } from '../../shared/sources';
import Basic from './examples/Basic';
import View from './examples/View';
import Large from './examples/Large';
import Limits from './examples/Limits';
import Programmatic from './examples/Programmatic';

const code = sources(import.meta.glob('./examples/*', { query: '?raw', import: 'default', eager: true }));

export default function DiagramPage() {
    return (
        <>
            <p class="lead">
                <Rich text="Nodes and the connections between them on a surface that the user pans and zooms. The user draws connections between the ports of nodes and moves their ends. The diagram is only the surface: toolbars and menus belong to the app, which uses the diagram’s methods." />
            </p>

            <Section anchor="import" title="Import">
                <Code
                    code={`
import { Diagram } from '@motifx-community/ui';
`}
                />
            </Section>

            <Section anchor="basic" title="Nodes and connections">
                <p>
                    <Rich text="Each node has an `id` and a position in diagram units. A node without a size takes the size of its content. Each connection joins two nodes by their `id`. `autoFit` fits the nodes into view once they are laid out. Drag the surface to pan, and hold Ctrl while turning the wheel to zoom." />
                </p>
                <Example stack files={code('Basic.tsx')}>
                    <Basic />
                </Example>
            </Section>

            <Section anchor="view" title="Moving the view">
                <p>
                    <Rich text="`zoomIn`, `zoomOut`, `fit` and `centerOn` move the view from code, and `animate` glides it with the motion of the design language. `onViewportChanged` reports every move. `background` sets the marks on the surface." />
                </p>
                <Example stack files={code('View.tsx')}>
                    <View />
                </Example>
            </Section>

            <Section anchor="limits" title="Limits">
                <p>
                    <Rich text="`minZoom` and `maxZoom` limit the zoom. `bounds` keeps the view over an area of the diagram, and centers the area when it is smaller than the view." />
                </p>
                <Example stack files={code('Limits.tsx')}>
                    <Limits />
                </Example>
            </Section>

            <Section anchor="large" title="Large diagrams">
                <p>
                    <Rich text="A diagram of more nodes than `detailLimit` (400 by default) keeps on the page only the nodes and lines in view and near it: a node is made when it first comes into view, a few hundred a frame at most, and leaves the page with its content kept when it goes out of view. A node not laid out yet takes the size of the nodes of its kind laid out so far, and its lines are drawn to it; it takes its own size once it comes into view. With more nodes in view than `detailLimit`, the diagram draws a sketch of them, each node a box and each line a plain line, until fewer are in view." />
                </p>
                <p>
                    <Rich text="`layout` and the images put every node on the page for a moment, to lay them out. Load ten thousand nodes below: they come at once, and panning, zooming and dragging stay as smooth as in a small diagram." />
                </p>
                <Example stack files={code('Large.tsx')}>
                    <Large />
                </Example>
            </Section>

            <Section anchor="programmatic" title="Programmatic use">
                <p>
                    <Rich text="`new Diagram(props)` creates the diagram without JSX. Each prop is also a property. A change made to the nodes in place is drawn on `refresh()` or on `reState()`." />
                </p>
                <Example stack files={code('Programmatic.tsx')}>
                    <Programmatic />
                </Example>
            </Section>
        </>
    );
}
