import { reactive } from '@motifx/core';
import { HtmlEditor } from '@motifx-community/ui';
import { PICTURE } from './picture';

/** Click the picture, then drag a handle at a corner: it keeps its proportions, and the HTML gets its width. */
export default function ResizeImages() {
  const s = reactive({ html: `<p>A picture in the text <img src="${PICTURE}" alt="A sunset over a hill"> between two words.</p>` });
  return (
    <>
      <HtmlEditor label="Post" x-model={() => s.html} minHeight="10rem" />
      <pre class="he-value" style={{ whiteSpace: 'pre-wrap' }}>
        <output>{() => s.html.replace(/data:image\/png;base64,[^"]+/, 'data:image/png;base64,…')}</output>
      </pre>
    </>
  );
}
