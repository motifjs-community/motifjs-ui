import { reactive } from '@motifx/core';
import { expression } from '@motifx-community/data';
import { ExpressionEditor } from '@motifx-community/ui';
import { orderNames, orderSchema } from './order';

/** Checked against the schema as it is typed: the problems where they are, the type it gives, and its value. */
export default function Checking() {
  const s = reactive({ text: "count(filter(rows, r => r.status = 'late')) > 0 and item.emial = null" });
  let editor: ExpressionEditor | null = null;

  // Read with the text, so they follow it from the first value on.
  const problems = () => (void s.text, (editor?.problems ?? []).map((p) => `${p.severity} at ${p.at[0]}–${p.at[1]}: ${editor!.problemText(p)}`).join('\n'));
  const type = () => (void s.text, editor?.resultType ? expression.typeText(editor.resultType) : '—');

  const value = () => {
    try {
      return JSON.stringify(expression.run(s.text, orderNames));
    } catch (e) {
      return e instanceof expression.ExpressionError ? `${e.code}: ${e.message}` : String(e);
    }
  };

  return (
    <>
      <ExpressionEditor ref={(c: ExpressionEditor) => (editor = c)} label="Condition" schema={orderSchema} expect="boolean" validateOn="input" x-model={() => s.text} stretch />
      <pre class="ee-problems" tabindex="0" aria-label="The problems">
        {() => problems() || 'No problems'}
      </pre>
      <output class="ee-type">{() => `Type: ${type()}`}</output>
      <output class="ee-value">{() => `Value: ${value()}`}</output>
    </>
  );
}
