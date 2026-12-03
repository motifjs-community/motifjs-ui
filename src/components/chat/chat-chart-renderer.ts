import type { ComponentBase } from '@motifx/core';
import type { ChatChartPart } from './chat-part';

/**
 * The door for charts in replies (`reply.chart()`): it gives what draws a chart part. The kit's own, `chatCharts`,
 * draws it with the kit's `Chart`; an app that gives no door carries no chart code, and a chart shows its values as a
 * table.
 *
 * @example
 * <Chat chartRenderer={chatCharts} />
 */
export interface ChatChartRenderer {
  /** Draws `part`. `live` while the reply is written: its marks may come in; a turn drawn again shows them at once. */
  render(part: ChatChartPart, live: boolean): ComponentBase;
}
