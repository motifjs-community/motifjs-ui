import { Chart } from '../chart/Chart';
import type { ChartSeries } from '../chart/chart-series';
import type { ChatChartRenderer } from './chat-chart-renderer';

/** A category of a chart in a reply, with the value of each series there. */
interface ChartRow {
  category: string;
  values: (number | null)[];
}

/**
 * The kit's door for charts in replies: each chart part is a `Chart`, a row per category and a series per set of
 * values, its table a button away. Give it to the chat's `chartRenderer`.
 */
export const chatCharts: ChatChartRenderer = {
  render(part, live) {
    const type = part.type ?? 'bar';
    const whole = type === 'pie' || type === 'donut';
    const chart = new Chart<ChartRow>({
      xField: 'category',
      animation: live,
      data: part.categories.map((category, i) => ({ category, values: part.series.map((s) => s.values[i] ?? null) })),
      series: part.series.map((s, n): ChartSeries<ChartRow> => ({ name: s.name, type: whole ? type : (s.type ?? type), yField: (row) => row.values[n] })),
      title: part.title ?? '',
      subtitle: part.subtitle ?? '',
      horizontal: !!part.horizontal,
      stacked: part.stacked ?? false,
      yAxis: part.format ? { format: part.format } : {}
    });
    chart.class.add('mx-chat__chart');
    return chart;
  }
};
