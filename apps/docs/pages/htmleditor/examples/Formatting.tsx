import { HtmlEditor } from '@motifx-community/ui';

const VALUE = [
  '<h2>Field notes</h2>',
  '<p>The editor keeps <strong>bold</strong>, <em>italic</em> and <u>underlined</u> text, <code>inline code</code> and <a href="https://motifjs.com">links</a>.</p>',
  '<ul><li>Blocks<ul><li>paragraphs, headings and quotes</li><li>lists and code</li></ul></li><li>Tables and images</li></ul>',
  '<blockquote><p>What it reads keeps only what it can show.</p></blockquote>',
  "<pre><code>editor.execute('bold');</code></pre>",
  '<table><thead><tr><th>Command</th><th>Keys</th></tr></thead><tbody><tr><td>Bold</td><td>Ctrl+B</td></tr><tr><td>Link</td><td>Ctrl+K</td></tr></tbody></table>',
].join('\n');

/** Every block the editor draws, ready for the toolbar. */
export default function Formatting() {
  return <HtmlEditor label="Field notes" value={VALUE} />;
}
