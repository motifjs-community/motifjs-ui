import { reactive } from '@motifx/core';
import { Button, HtmlEditor, TextArea } from '@motifx-community/ui';

const SAMPLE = [
  '<div onclick="alert(1)">A div with a click handler</div>',
  '<p><span style="font-weight: 700">Bold by style</span>, <font color="red">a color kept</font>, <span style="position: fixed; letter-spacing: 3px">other styles dropped</span></p>',
  '<script>alert("never")</script>',
  '<p align="center">Centered by an old attribute</p>',
  '<p><a href="javascript:alert(1)">a javascript: link</a> and <a href="https://example.com">a safe one</a></p>',
  '<table width="100%" cellpadding="0" cellspacing="0" bgcolor="#f4f4f4"><tr><td align="center" style="padding: 12px"><table width="420" cellpadding="8" style="background-color: #ffffff; border: 1px solid #dddddd"><tr><td bgcolor="#1a73e8" style="color: #ffffff">A layout table</td></tr><tr><td style="border-radius: 6px">its table inside a table kept, its rounded corners dropped</td></tr></table></td></tr></table>',
].join('\n');

/** Any HTML above; what the editor keeps of it, and the value it writes, below. */
export default function WhatItKeeps() {
  const s = reactive({ input: SAMPLE, kept: '' });
  let editor: HtmlEditor | null = null;

  const read = () => {
    if (!editor) return;
    editor.value = '';
    editor.insertHtml(s.input);
  };

  return (
    <>
      <TextArea label="Any HTML" x-model={() => s.input} rows={6} spellcheck={false} />
      <Button text="Read it into the editor" variant="outline" onclick={read} />
      <HtmlEditor label="What the editor keeps" minHeight="5rem" onValueChanged={(e) => (s.kept = e.value)} ref={(c: HtmlEditor) => (editor = c)} />
      <pre class="he-kept" style={{ whiteSpace: 'pre-wrap' }}>
        <output>{() => s.kept}</output>
      </pre>
    </>
  );
}
