import { reactive } from '@motifx/core';
import { data } from '@motifx-community/data';
import { Button } from '@motifx-community/ui';
import { makeSales, type Sale } from './sales';

interface Cell {
  id: string;
  text: string;
}

interface Line {
  id: string;
  depth: number;
  label: string;
  count: number;
  expandable: boolean;
  open: boolean;
  path: readonly unknown[];
  cells: Cell[];
}

/** `loadPivot` over sales in memory: the row members down, the years across, `values(row, column)` in the cells. */
export default function LoadPivot() {
  const s = reactive({ years: [] as { id: string; text: string }[], lines: [] as Line[] });
  const sales = new data.ArrayAdapter<Sale, number>({ data: makeSales(), key: 'id', fields: { date: 'date' } });
  let expanded: unknown[][] = [];

  const sum = (values: readonly unknown[] | undefined) =>
    values && typeof values[0] === 'number' ? values[0].toLocaleString('en-US', { maximumFractionDigits: 0 }) : '—';

  const load = async () => {
    const p = await sales.loadPivot({
      rows: [{ field: 'region' }, { field: 'city' }],
      columns: [{ field: 'date', interval: 'year' }],
      measures: [{ type: 'sum', field: 'amount' }],
      expandedRows: expanded,
    });
    const years = p.columns.children ?? [];
    s.years = years.map((y) => ({ id: String(y.key), text: String(y.key) }));
    const lines: Line[] = [];
    const walk = (member: data.PivotMember, depth: number) => {
      const id = JSON.stringify(member.path);
      lines.push({
        id,
        depth,
        label: member.path.length ? String(member.key) : 'All regions',
        count: member.count,
        expandable: member.path.length === 1,
        open: !!member.children,
        path: member.path,
        cells: [...years, p.columns].map((column) => ({ id: `${id}:${String(column.key)}`, text: sum(p.values(member, column)) })),
      });
      for (const child of member.children ?? []) walk(child, depth + 1);
    };
    walk(p.rows, 0);
    s.lines = lines;
  };

  const toggle = (line: Line) => {
    expanded = line.open ? expanded.filter((path) => JSON.stringify(path) !== line.id) : [...expanded, [...line.path]];
    void load();
  };
  void load();

  return (
    <div class="table-scroll" tabindex="0">
      <table class="token-table">
        <thead>
          <tr>
            <th>Member</th>
            {s.years.map((y) => (
              <th key={y.id}>{y.text}</th>
            ))}
            <th>Total</th>
          </tr>
        </thead>
        <tbody>
          {s.lines.map((line) => (
            <tr key={line.id}>
              <th scope="row">
                <div style={`display: flex; align-items: center; gap: 0.5rem; padding-inline-start: ${line.depth * 1.25}rem`}>
                  {line.expandable && <Button text={line.open ? 'Close' : 'Open'} size="sm" variant="ghost" onclick={() => toggle(line)} />}
                  <span>{`${line.label} · ${line.count} sales`}</span>
                </div>
              </th>
              {line.cells.map((cell) => (
                <td key={cell.id}>{cell.text}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
