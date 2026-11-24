import { reactive } from '@motifx/core';
import { expression } from '@motifx-community/data';
import { ExpressionEditor } from '@motifx-community/ui';
import { orderNames, orderSchema } from './order';

/** A template over several lines: plain text with expressions in {{ }}, and the text it writes. */
export default function Template() {
  const s = reactive({
    text: "Dear {{ item.customer }},\nyour order {{ item.id }} of {{ format(item.total, '#,##0.00', 'en-US') }} is {{ diffDays(item.dueOn, today()) }} days late.\nIt has {{ count(item.lines) }} lines: {{ join(map(item.lines, l => l.product), ', ') }}.",
  });

  const written = () => {
    try {
      return expression.render(s.text, orderNames, { now: new Date('2026-03-10T09:00:00Z'), timeZone: 'UTC' });
    } catch (e) {
      return e instanceof expression.ExpressionError ? e.message : String(e);
    }
  };

  return (
    <>
      <ExpressionEditor label="Message" template multiline rows={4} schema={orderSchema} x-model={() => s.text} stretch />
      <pre class="ee-written">{() => written()}</pre>
    </>
  );
}
