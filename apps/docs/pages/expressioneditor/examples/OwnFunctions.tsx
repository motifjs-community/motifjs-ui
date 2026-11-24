import { reactive } from '@motifx/core';
import { expression } from '@motifx-community/data';
import { Button, ExpressionEditor, Stack } from '@motifx-community/ui';
import { orderNames, orderSchema } from './order';

/** A function of the application: offered, checked and described as the library's are. */
const vat: expression.Function = {
  name: 'vat',
  category: 'number',
  params: [
    { name: 'amount', kinds: ['number'] },
    { name: 'rate', kinds: ['number'], optional: true },
  ],
  returns: () => ({ name: 'number' }),
  run: ([amount, rate]) => Math.round((amount as number) * ((rate as number | undefined) ?? 0.2) * 100) / 100,
  description: 'The value added tax of an amount, at a rate (0.2 when none is given).',
  example: 'vat(item.total)',
};

const FIELDS = ['item.total', 'item.customer', 'item.dueOn', 'count(item.lines)'];

/** The application's function, and buttons that write a field at the caret. */
export default function OwnFunctions() {
  const s = reactive({ text: 'item.total + vat(item.total)' });
  let editor: ExpressionEditor | null = null;

  const value = () => {
    try {
      return JSON.stringify(expression.run(s.text, orderNames, { functions: [vat] }));
    } catch (e) {
      return e instanceof expression.ExpressionError ? e.message : String(e);
    }
  };

  return (
    <>
      <ExpressionEditor ref={(c: ExpressionEditor) => (editor = c)} label="Total with tax" schema={orderSchema} functions={[vat]} expect="number" x-model={() => s.text} stretch />
      <Stack orientation="horizontal" wrap>
        {FIELDS.map((field) => (
          <Button key={field} text={field} variant="outline" size="sm" onclick={() => editor?.insertText(field)} />
        ))}
      </Stack>
      <output class="ee-value">{() => `Value: ${value()}`}</output>
    </>
  );
}
