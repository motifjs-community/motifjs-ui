import { Example, Rich, Section } from '../../shared/doc';
import { sources } from '../../shared/sources';
import Parts from './examples/Parts';

const code = sources(import.meta.glob('./examples/*', { query: '?raw', import: 'default', eager: true }));

export default function PivotGridRemotePage() {
  return (
    <>
      <p class="lead">
        <Rich text="A pivot a server computes is read from it: the members open, or, where the server computes the parts of pivots too, only what the view reaches as it scrolls, so a large result never comes whole." />
      </p>

      <Section anchor="server" title="Pivots a server computes">
        <p>
          <Rich text="With a `dataSource` whose adapter computes pivots (`capabilities.pivot`: OData with `aggregation`, REST with `pivot`), the server groups and sums the rows, and the pivot gets the members and values of the members open; opening a member asks for its children, and a header filter for the members of its field alone. A field read with `value` or a custom summary needs the rows: they are loaded and pivoted in the browser. The [overview](/pivotgrid#data) has an example." />
        </p>
      </Section>

      <Section anchor="parts" title="Read in parts as it scrolls">
        <p>
          <Rich text="Where the adapter computes the parts of pivots too (`capabilities.pivotWindow`: OData with `aggregation`, REST with `pivot` unless `window: false`), the pivot reads them by itself as the view reaches them. The first view takes three requests: the first part of each axis, which tells how many members it has, then the values of those parts; a level open by default adds one, read first, and one more where its members take more than a part. Values are read a part at a time too: a scroll within the parts read asks for nothing, and the next part is read half a part before the view reaches it. A long move waits until the scroll stops, so the parts passed over are not read, and lets go of the requests still on their way. A member not read yet shows as an empty line that reads as loading. `partSize` sets the members of a part: 100 rows and 40 columns by default." />
        </p>
        <Example files={code('Parts.tsx', 'orders.ts', 'orders-worker.ts')} stack>
          <Parts />
        </Example>
        <p>
          <Rich text="Above, a million orders stand on a server in a worker that answers the REST adapter as an endpoint would, one request at a time; like a database, it finds the orders of regions and customers by an index and keeps the members it ordered. The note under the pivot counts what it answered: with the regions open, the first view takes four requests; with every customer open as well, 400,000 lines, four; with the customers across, three." />
        </p>
        <p>
          <Rich text="The button at the end of the field panel exports the pivot to CSV: it is read whole, a run of rows at a time, the next run read while one is written, and the panel over the table counts the rows ([Export](/pivotgrid/export#parts))." />
        </p>
      </Section>

      <Section anchor="whole" title="What is read whole">
        <p>
          <Rich text="A level open by default (`expanded`, `expandAll`) with a level below it is placed by counts where the adapter provides them (`capabilities.pivotBlocks`: OData with `aggregation`, REST and SOAP with `pivot: { blocks: true }`): the pivot asks how many members stand below each part of its members, which gives every line its place, and reads the members of a part as the view reaches it. Where the adapter does not provide them, such a level has its members read whole with the number of their children: the members open must be known to place the others. A level ordered by a data field is ordered on the server. An order of the browser's own, by `compare` or by texts (`sortBy: 'text'`), would need every member first: read in parts, the members come in the server's order by their values instead, and development is told so; a pivot read whole keeps those orders. A member opened one by one under a member read in parts is found by its place among its parent's children. The values read stay through a new order or layout of the same fields; a new query or new fields read them again." />
        </p>
      </Section>

      <Section anchor="copy" title="Selecting and copying">
        <p>
          <Rich text="Cell ranges and the active cell keep their members through the parts that come and go. Ctrl+C and `copy()` read the cells of the ranges first, up to 100,000 of them; past that nothing is copied, and that is told. `copy()` resolves to the text. `onContentReady` gives no result (`null`), and `result` and `layout` stay `null`: no whole result is read." />
        </p>
      </Section>

      <Section anchor="wide" title="Wide pivots">
        <p>
          <Rich text="Columns are drawn as rows are: only those in view have cells. Where they are wider than a browser scrolls (past ten million pixels), the scroll is scaled, so 100,000 columns scroll as a hundred do; the example shows it with the customers across." />
        </p>
      </Section>

      <Section anchor="contract" title="A server of your own">
        <p>
          <Rich text="A REST endpoint answers the parts as the data layer asks for them, a body with `kind` (`members`, `counts` or `cells`, and `blocks` with `pivot: { blocks: true }`); [Pivots and loading in parts](/data-layer/pivot#rest) gives each body and answer. Its memory engine computes them over rows a server holds (`pivotMembers`, `pivotCounts`, `pivotCellGroups`, `pivotBlocks`), as the worker above does." />
        </p>
      </Section>
    </>
  );
}
