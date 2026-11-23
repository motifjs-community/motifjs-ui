import { ApiTable, Example, Rich, Section } from '../../shared/doc';
import { sources } from '../../shared/sources';
import Layout from './examples/Layout';
import LayoutTables from './examples/LayoutTables';
import MapCorner from './examples/MapCorner';
import Images from './examples/Images';
import SaveLoad from './examples/SaveLoad';

const code = sources(import.meta.glob('./examples/*', { query: '?raw', import: 'default', eager: true }));

const LAYOUT_OPTIONS = [
    ['type', "`'layered' | 'tree' | 'grid'`", "`'layered'`", 'Layers the connections run across, a tree, or rows.'],
    ['direction', "`'down' | 'right' | 'up' | 'left'`", "`'down'`", 'The way the connections of layers and of a tree run.'],
    ['nodeGap, layerGap', '`number`', '`40`, `80`', 'The room between two nodes side by side, and between two layers or two levels of a tree, in diagram units. A grid takes `nodeGap` both ways.'],
    ['columns', '`number`', 'About as wide as high', 'The nodes in a row of a grid.'],
    ['nodes', '`readonly string[]`', 'Every node in no group', 'The nodes to place; a group takes the nodes in it along.'],
    ['animate', '`boolean`', '`false`', 'The nodes glide to their places with the motion of the design language.'],
    ['fit', '`boolean`', '`false`', 'Fits the nodes into view once they are placed.'],
];

const MINI_MAP = [
    ['visible', "`boolean`", "`true`", 'Shows the map.'],
    ['position', "`'top-start' | 'top-end' | 'bottom-start' | 'bottom-end'`", "`'bottom-end'`", 'The corner it stands in; `start` and `end` follow the direction of the page.'],
    ['width, height', "`number`", "The design language’s", 'Its size in pixels.'],
    ['label', "`string`", "The kit string “Diagram map”", 'Its accessible name.'],
];

const MAP_PROPS = [
    ['diagram', '`Bind<Diagram | null>`', '`null`', 'The diagram the map shows and moves the view of.'],
    ['label', '`Bind<string>`', 'The kit string “Diagram map”', 'The accessible name of the map.'],
];

const EXPORT_OPTIONS = [
    ['nodes', '`readonly string[]`', 'Every node', 'The nodes to draw, with the connections between them.'],
    ['padding', '`number`', '`16`', 'The room around the drawing, in diagram units.'],
    ['background', '`string`', 'The color behind the diagram', "The background, or `'transparent'` for none."],
    ['scale', '`number`', '`2`', 'The pixels of a PNG for a unit of the diagram. A drawing too large for the browser to hold as one image is drawn at a smaller scale.'],
];

export default function DiagramLayoutPage() {
    return (
        <>
            <p class="lead">
                <Rich text="Placing the nodes automatically, a map of the whole diagram, saving and loading, and images of the diagram." />
            </p>

            <Section anchor="layout" title="Automatic layout">
                <p>
                    <Rich text="`layout(options)` places the nodes. `layered` puts them in layers that every connection crosses the same way, `down`, `right`, `up` or `left`: a connection that closes a cycle is turned round, the layers keep the connections as short as they can be, and the order in each layer crosses as few of them as it can. `tree` hangs each node under the first node that reaches it, each node over the middle of its children. `grid` puts them in rows, in the order of `nodes`." />
                </p>
                <p>
                    <Rich text="The nodes keep the top left corner of the place they took; with `animate` they glide there, and `fit` brings them into view. A group takes the nodes in it along, and a node that may not be dragged stays where it is. A long connection of a layered layout passes each layer at a point of its own beside the nodes; a right-angled one finds its own way. The layout is one step of the history, cancelled by `onNodesMoving` and told by `onNodesMoved`. Called before the nodes are laid out, it waits for them. `autoLayout` lays nodes given without places out as `layoutOptions` say once they are first laid out, as a part of showing them: neither a step of the history nor told. The `layout` command makes the layout of `layoutOptions`." />
                </p>
                <Example stack files={code('Layout.tsx')}>
                    <Layout />
                </Example>
                <p>
                    <Rich text="Ports count: a connection that leaves a table by a lower row pulls the table it reaches lower, so the lines of a table diagram cross less." />
                </p>
                <Example stack files={code('LayoutTables.tsx')}>
                    <LayoutTables />
                </Example>
                <ApiTable head={['Option', 'Type', 'Default', 'Description']} rows={LAYOUT_OPTIONS} />
            </Section>

            <Section anchor="map" title="Map">
                <p>
                    <Rich text="`miniMap` shows a map of the whole diagram in a corner of it: `true`, or the options below. The map shows the nodes, the part in view outlined and the rest dimmed. A click glides the view there, a drag moves it, and the wheel zooms around the point under the pointer; with the keys, the arrows pan and plus and minus zoom. It has no buttons: the app’s own buttons run the diagram’s `zoomIn`, `zoomOut` and `zoomToFit` commands." />
                </p>
                <Example stack files={code('MapCorner.tsx')}>
                    <MapCorner />
                </Example>
                <ApiTable head={['Option', 'Type', 'Default', 'Description']} rows={MINI_MAP} />
                <p>
                    <Rich text="`DiagramMap` is the same map as a component of its own, for a place outside the diagram, such as a side panel: give it the diagram in `diagram`, and it follows the nodes, the view and the selection." />
                </p>
                <ApiTable head={['Prop', 'Type', 'Default', 'Description']} rows={MAP_PROPS} />
            </Section>

            <Section anchor="saving" title="Saving and loading as JSON">
                <p>
                    <Rich text="`save()` gives copies of the nodes, the connections and the view as plain data, which `JSON.stringify` writes as a JSON text to keep in a file, in storage or on a server. `load(data)` shows such data again, or its JSON text: copies of its nodes and connections fill the same arrays, the view moves to the one saved (the nodes are fitted into view when none was), and the selection and the history are cleared. Data that cannot be read is reported and changes nothing." />
                </p>
                <Example stack files={code('SaveLoad.tsx')}>
                    <SaveLoad />
                </Example>
            </Section>

            <Section anchor="images" title="Images">
                <p>
                    <Rich text="`toSVG()` gives the diagram as an SVG document that stands alone, and `toDataURL()` and `toBlob()` give it as a PNG. The image is made of shapes and texts: the lines and their marks, the boxes, borders and texts of the nodes and labels in the colors of the design language, glyphs and pictures; not the selection, the ports or the handles. Shadows and gradients are not drawn, and a PNG has only the fonts installed on the system: a font the page loads from the web is replaced by one of them, kept as wide as on the page." />
                </p>
                <Example stack files={code('Images.tsx')}>
                    <Images />
                </Example>
                <ApiTable head={['Option', 'Type', 'Default', 'Description']} rows={EXPORT_OPTIONS} />
            </Section>
        </>
    );
}
