import { reactive } from '@motifx/core';
import { HtmlEditor, Switch } from '@motifx-community/ui';

const VALUE = `<h2>Quarterly report</h2>
<p>Sales rose in <strong>every region</strong>; the <a href="https://example.com">details</a> are below.</p>
<table><thead><tr><th>Region</th><th>Change</th></tr></thead><tbody><tr><td>North</td><td>+12%</td></tr><tr><td>South</td><td>+8%</td></tr></tbody></table>
<ul><li>Put the caret in the table: the Table tab shows.</li></ul>`;

/** The same editor with a ribbon or with the toolbar: the developer picks one with `ribbon`. */
export default function Ribbon() {
  const s = reactive({ ribbon: true });
  return (
    <>
      <Switch label="Ribbon" x-model={() => s.ribbon} />
      <HtmlEditor label="Report" ribbon={() => s.ribbon} value={VALUE} minHeight="10rem" />
    </>
  );
}
