import { reactive } from '@motifx/core';
import { Button, HtmlEditor, Stack, type HtmlEditorCommand } from '@motifx-community/ui';

const CHECKED: HtmlEditorCommand[] = ['bold', 'undo', 'outdent', 'deleteRow'];

/** Commands run from outside the editor; the toolbar is off. */
export default function Commands() {
  const s = reactive({ can: '' });
  let editor: HtmlEditor | null = null;

  const run = (command: HtmlEditorCommand) => {
    editor?.execute(command);
    editor?.focus();
  };
  const check = () => {
    s.can = CHECKED.map((command) => `${command}: ${editor?.canExecute(command) ? 'yes' : 'no'}`).join(', ');
  };

  return (
    <>
      <Stack orientation="horizontal" wrap align="center">
        <Button text="Bold" variant="outline" onclick={() => run('bold')} />
        <Button text="Heading 2" variant="outline" onclick={() => run('heading2')} />
        <Button text="Bulleted list" variant="outline" onclick={() => run('bulletList')} />
        <Button text="Quote" variant="outline" onclick={() => run('quote')} />
        <Button text="Undo" variant="outline" onclick={() => run('undo')} />
      </Stack>
      <HtmlEditor
        label="Message"
        toolbar={false}
        value="<p>Select a word here, then press the buttons above.</p>"
        minHeight="6rem"
        ref={(c: HtmlEditor) => (editor = c)}
      />
      <Stack orientation="horizontal" wrap align="center">
        <Button text="What can run?" variant="outline" onclick={check} />
        <output>{() => s.can}</output>
      </Stack>
    </>
  );
}
