import { reactive } from '@motifx/core';
import { Diagram, Stack, type DiagramEdge, type DiagramNode } from '@motifx-community/ui';

/** The nodes and connections each time the example is shown: the diagram changes the arrays it is given. */
const nodes = (): DiagramNode[] => [
    { id: 'plan', x: 0, y: 80, text: 'Plan' },
    { id: 'write', x: 220, y: 0, text: 'Write' },
    { id: 'send', x: 220, y: 160, text: 'Send' },
];

const edges = (): DiagramEdge[] => [
    { id: 'e1', source: 'plan', target: 'write' },
    { id: 'e2', source: 'plan', target: 'send' },
];

/**
 * Double-click a node's text, or press F2 on the node under the keys, to edit it in place; Enter or leaving the editor
 * writes the text, Escape keeps the old one. `onTextChanging` trims the text and refuses an empty one.
 */
export default function EditText() {
    const s = reactive({ last: 'No text changed yet.' });
    return (
        <Stack gap="md" class="docs-wide">
            <Diagram
                label="Steps"
                autoFit
                nodes={nodes()}
                edges={edges()}
                textEditable
                onTextChanging={(e) => {
                    e.text = e.text.trim();
                    if (!e.text) e.cancel = true;
                }}
                onTextChanged={(e) => (s.last = `${e.previous} is now ${e.text}.`)}
            />
            <output>{() => s.last}</output>
        </Stack>
    );
}
