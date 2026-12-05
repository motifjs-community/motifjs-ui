import { reactive } from '@motifx/core';
import { Button, HtmlEditor, Stack, Switch } from '@motifx-community/ui';

const VALUE = [
  '<p><span style="font-family: Georgia, serif; font-size: 18pt; color: #1864ab">Quarterly review</span></p>',
  '<p>Revenue is <span style="color: #1e7e34"><strong>up 12%</strong></span>; two accounts are <span style="background-color: #ffd43b">still open</span>.</p>',
  '<p><span style="font-size: 9pt; color: #5f5f5f">Sent from the planning desk.</span></p>',
].join('\n');

/**
 * The color, the highlight, the font and the size of text: kept from the HTML, given by the toolbar, and given from
 * code with `execute(command, value)`. `commandValue` tells what the selection has. Without `textStyles` the editor
 * drops them all. On a dark theme a color that would not read shows lighter (`adaptColors`); the HTML below keeps it
 * as written.
 */
export default function TextStyles() {
  const s = reactive({ html: VALUE, keep: true, color: '' });
  let editor: HtmlEditor | null = null;

  const tell = () => {
    const color = editor?.commandValue('textColor');
    s.color = color === undefined ? 'several colors' : (color ?? 'no color');
  };

  return (
    <>
      <Stack orientation="horizontal" wrap align="center">
        <Button text="Dark red" variant="outline" onclick={() => editor?.execute('textColor', '#c00000')} />
        <Button text="Highlight" variant="outline" onclick={() => editor?.execute('backColor', '#ffd43b')} />
        <Button text="Georgia, 14pt" variant="outline" onclick={() => (editor?.execute('fontFamily', 'Georgia, serif'), editor?.execute('fontSize', '14pt'))} />
        <Button text="No color" variant="outline" onclick={() => (editor?.execute('textColor', null), editor?.execute('backColor', null))} />
        <Button text="Color of the selection" variant="outline" onclick={tell} />
        <output class="he-color">{() => s.color}</output>
      </Stack>
      <Switch label="Keep the styles of text" x-model={() => s.keep} />
      <HtmlEditor label="Text" textStyles={() => s.keep} x-model={() => s.html} ref={(c: HtmlEditor) => (editor = c)} />
      <pre class="he-html" style={{ whiteSpace: 'pre-wrap' }}>
        <output>{() => s.html}</output>
      </pre>
    </>
  );
}
