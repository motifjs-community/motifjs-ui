import { reactive } from '@motifx/core';
import { Button, HtmlEditor, Stack } from '@motifx-community/ui';

/** An editor bound with x-model, its HTML shown live under it, and editors created with `new` and added. */
export default function Programmatic() {
  const s = reactive({ note: '<p>MotifJS keeps the <strong>DOM</strong> it builds.</p>' });
  let added = 0;
  let host: Stack | null = null;

  const addProgrammatic = () => {
    const editor = new HtmlEditor({ label: `Mail ${++added}`, value: '<p>Hello</p>', minHeight: '5rem' });
    host?.controls.add(editor);
    editor.focus();
  };

  return (
    <>
      <HtmlEditor label="&Note" x-model={() => s.note} minHeight="6rem" />
      <pre class="he-value" style={{ whiteSpace: 'pre-wrap' }}>
        <output>{() => s.note}</output>
      </pre>
      <Button text="Add an editor programmatically" variant="outline" onclick={addProgrammatic} />
      <Stack ref={(c: Stack) => (host = c)} />
    </>
  );
}
