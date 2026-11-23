import { Diagram, type DiagramClassNode, type DiagramEdge } from '@motifx-community/ui';

/** A class diagram: inheritance, composition with how many objects each end takes, and a dependency. */
export default function Classes() {
    const nodes: DiagramClassNode[] = [
        {
            id: 'drawing',
            x: 0,
            y: 0,
            kind: 'class',
            text: 'Drawing',
            attributes: [{ name: 'shapes', type: 'Shape[]', visibility: 'private' }],
            methods: [
                { name: 'add(shape: Shape)', type: 'void', visibility: 'public' },
                { name: 'render()', type: 'void', visibility: 'public' },
            ],
        },
        {
            id: 'shape',
            x: 380,
            y: 0,
            kind: 'class',
            text: 'Shape',
            abstract: true,
            attributes: [
                { name: 'name', type: 'string', visibility: 'protected' },
                { name: 'count', type: 'number', visibility: 'private', static: true },
            ],
            methods: [
                { name: 'area()', type: 'number', visibility: 'public', abstract: true },
                { name: 'describe()', type: 'string', visibility: 'public' },
            ],
        },
        { id: 'circle', x: 260, y: 280, kind: 'class', text: 'Circle', attributes: [{ name: 'radius', type: 'number', visibility: 'private' }], methods: [{ name: 'area()', type: 'number', visibility: 'public' }] },
        {
            id: 'rectangle',
            x: 520,
            y: 280,
            kind: 'class',
            text: 'Rectangle',
            attributes: [
                { name: 'width', type: 'number', visibility: 'private' },
                { name: 'height', type: 'number', visibility: 'private' },
            ],
            methods: [{ name: 'area()', type: 'number', visibility: 'public' }],
        },
        { id: 'renderer', x: 0, y: 280, kind: 'class', text: 'Renderer', stereotype: 'interface', methods: [{ name: 'draw(shape: Shape)', type: 'void', visibility: 'public', abstract: true }] },
    ];
    const edges: DiagramEdge[] = [
        { id: 'circle-shape', source: 'circle', target: 'shape', path: 'step', targetMarker: 'triangle-open' },
        { id: 'rectangle-shape', source: 'rectangle', target: 'shape', path: 'step', targetMarker: 'triangle-open' },
        { id: 'drawing-shape', source: 'drawing', target: 'shape', path: 'straight', sourceMarker: 'diamond', targetMarker: 'arrow-open', sourceLabel: '1', targetLabel: '0..*' },
        { id: 'drawing-renderer', source: 'drawing', target: 'renderer', path: 'straight', targetMarker: 'arrow-open', dashed: true, label: 'uses' },
    ];
    return <Diagram class="docs-wide" label="Shapes" nodes={nodes} edges={edges} autoFit />;
}
