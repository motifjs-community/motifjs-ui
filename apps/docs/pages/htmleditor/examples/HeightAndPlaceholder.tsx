import { HtmlEditor } from '@motifx-community/ui';

const LONG = Array.from({ length: 12 }, (_, i) => `<p>Paragraph ${i + 1} of a longer text.</p>`).join('\n');

/** A fixed height that scrolls, a box that grows with its content, and the placeholder. */
export default function HeightAndPlaceholder() {
  return (
    <>
      <HtmlEditor label="Fixed height" value={LONG} height="10rem" />
      <HtmlEditor label="Grows with the content" value="<p>Type here to see the box grow.</p>" />
      <HtmlEditor label="Placeholder" minHeight="8rem" placeholder="Write the description here." />
    </>
  );
}
