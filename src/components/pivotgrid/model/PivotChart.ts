import type { ChartSeries } from '../../chart/chart-series';
import type { PivotGridChartOptions } from '../pivot-grid-chart-options';
import type { PivotGridChartRow } from '../pivot-grid-chart-data';
import type { data } from '@motifx-community/data';
import type { PivotWindowLine } from './PivotAxisWindow';
import type { PivotLayout } from './PivotLayout';
import type { PivotTable } from './PivotTable';
import type { PivotTexts } from './PivotTexts';
import type { PivotLine } from './pivot-line';

type Axis = 'row' | 'column';
type Range = { first: number; end: number };

/** A line of an axis as a chart draws it: one member (or total), and its lines, one per data field where they run along it. */
interface Entry {
  readonly key: string;
  readonly text: string;
  /** The line of a data field; the member's only line where the data fields do not run along the axis. */
  line(measure: number): PivotWindowLine | undefined;
}

/** A row of the chart: its text, and its value where it meets a line of the other axis in a data field. */
export interface PivotChartArgument {
  readonly text: string;
  value(other: PivotWindowLine, measure: number): unknown;
}

/** The chart of a pivot: its rows and its series. */
export interface PivotChart {
  readonly rows: PivotGridChartRow[];
  readonly series: ChartSeries<PivotGridChartRow>[];
}

/** The data fields a chart draws, by their places. */
export function chartMeasures<T>(table: PivotTable<T>, o: PivotGridChartOptions): number[] {
  const all = table.fields.data.map((_, i) => i);
  if (!o.dataFields) return all;
  return o.dataFields.map((ref) => table.fields.dataIndex(ref)).filter((i) => i >= 0);
}

/**
 * The lines of an axis a chart draws, one entry per member: those the table shows (in view where it is read in parts),
 * members and, as asked, totals and grand totals.
 */
export function chartEntries<T>(table: PivotTable<T>, texts: PivotTexts<T>, axis: Axis, o: PivotGridChartOptions, view: Range | null): Entry[] {
  const lines = axis === 'row' ? table.rows : table.columns;
  const range = table.parts && view ? view : { first: 0, end: lines.length };
  const entries = new Map<string, { text: string; lines: Map<number, PivotWindowLine> }>();
  for (let i = Math.max(0, range.first); i < Math.min(range.end, lines.length); i++) {
    const line = lines.at(i);
    if (line.kind === 'header' || line.kind === 'loading') continue;
    if (line.kind === 'total' && !o.totals) continue;
    if (line.kind === 'grand' && !o.grandTotals) continue;
    const key = `${line.kind}|${JSON.stringify(line.member.path)}`;
    let entry = entries.get(key);
    if (!entry) entries.set(key, (entry = { text: texts.line(axis, line as PivotLine), lines: new Map() }));
    entry.lines.set(line.measure, line);
  }
  return [...entries].map(([key, e]) => ({ key, text: e.text, line: (m) => e.lines.get(m) ?? e.lines.get(-1) }));
}

/** The rows of a chart from the lines the table shows on the argument axis. */
export function shownArguments<T>(table: PivotTable<T>, texts: PivotTexts<T>, axis: Axis, o: PivotGridChartOptions, view: Range | null): PivotChartArgument[] {
  return chartEntries(table, texts, axis, o, view).map((entry) => ({
    text: entry.text,
    value: (other, m) => {
      const line = entry.line(m);
      if (!line) return undefined;
      return axis === 'row' ? table.value(line, other) : table.value(other, line);
    },
  }));
}

/** A member as a chart's row names it: its keys from the top down, or the grand total. */
export function memberArgument<T>(texts: PivotTexts<T>, axis: Axis, member: data.PivotMember, value: PivotChartArgument['value']): PivotChartArgument {
  const line: PivotLine = { member, kind: member.path.length ? 'member' : 'grand', measure: -1, position: 0 };
  return { text: texts.line(axis, line), value };
}

/**
 * The rows of a chart from every member of a level of a whole result, in the order the table shows them, each with its
 * summaries; the grand total after them, as asked.
 */
export function levelArguments<T>(layout: PivotLayout<T>, texts: PivotTexts<T>, axis: Axis, level: number, o: PivotGridChartOptions): PivotChartArgument[] {
  const result = layout.result;
  const root = axis === 'row' ? result.rows : result.columns;
  const values = (member: data.PivotMember) => (other: PivotWindowLine, m: number) => (axis === 'row' ? result.values(member, other.member) : result.values(other.member, member))?.[m];
  const out: PivotChartArgument[] = [];
  const walk = (member: data.PivotMember) => {
    if (member.path.length === level + 1) {
      out.push(memberArgument(texts, axis, member, values(member)));
      return;
    }
    for (const child of layout.ordered(axis, member.children ?? [])) walk(child);
  };
  walk(root);
  if (o.grandTotals) out.push(memberArgument(texts, axis, root, values(root)));
  return out;
}

/** The chart: a row per argument, a series per line of the other axis and data field drawn. */
export function chartOf<T>(table: PivotTable<T>, texts: PivotTexts<T>, args: readonly PivotChartArgument[], others: readonly Entry[], o: PivotGridChartOptions): PivotChart {
  const measures = chartMeasures(table, o);
  const many = measures.length > 1;
  const series: (ChartSeries<PivotGridChartRow> & { yField: string })[] = [];
  const cells: { field: string; other: Entry; measure: number }[] = [];
  for (const other of others) {
    for (const measure of measures) {
      if (!other.line(measure)) continue;
      const field = `s${series.length}`;
      const title = many ? ` · ${table.fields.title(table.fields.data[measure])}` : '';
      series.push({ type: o.type ?? 'bar', name: `${other.text}${title}`, yField: field, format: (v: unknown) => texts.value(measure, v) });
      cells.push({ field, other, measure });
    }
  }
  const rows = args.map((arg) => {
    const row: Record<string, unknown> = { x: arg.text };
    for (const c of cells) row[c.field] = arg.value(c.other.line(c.measure)!, c.measure) ?? null;
    return row as PivotGridChartRow;
  });
  return { rows, series };
}
