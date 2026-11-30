import { Button, HtmlEditor } from '@motifx-community/ui';

/** `sourceView` shows the HTML itself to edit as text; `execute('source')` and the toolbar's last item toggle it. */
export default function SourceView() {
  let editor: HtmlEditor | null = null;
  return (
    <>
      <Button text="Switch the view" variant="outline" onclick={() => editor?.execute('source')} />
      <HtmlEditor label="Body" value="<p>Edit this <strong>either</strong> way.</p>" minHeight="6rem" ref={(c: HtmlEditor) => (editor = c)} />
      <HtmlEditor label="Starts as source" value="<p>The same field, open on its source.</p>" sourceView minHeight="6rem" />
    </>
  );
}
