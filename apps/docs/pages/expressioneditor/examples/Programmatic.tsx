import { reactive } from '@motifx/core';
import { Button, ExpressionEditor, Stack } from '@motifx-community/ui';
import { orderSchema } from './order';

/** A condition bound with x-model, and template fields created with `new` and added programmatically. */
export default function Programmatic() {
  const s = reactive({ when: "item.status = 'late' and item.total > 1000", log: '' });
  let added = 0;
  let host: Stack | null = null;

  const addProgrammatic = () => {
    const subject = new ExpressionEditor({ label: `Subject ${++added}`, template: true, schema: orderSchema, stretch: true });
    subject.value = 'Order {{ item.id }} is late';
    subject.onValueChanged((e) => (s.log = `${subject.label}: ${e.value}`));
    host?.controls.add(subject);
    subject.focus();
  };

  return (
    <>
      <ExpressionEditor label="&When" schema={orderSchema} expect="boolean" x-model={() => s.when} helpText={() => `${s.when.length} characters`} stretch />
      <Stack orientation="horizontal" wrap align="center">
        <Button text="Add a template field programmatically" variant="outline" onclick={addProgrammatic} />
        <output class="ee-log">{() => s.log}</output>
      </Stack>
      <Stack ref={(c: Stack) => (host = c)} />
    </>
  );
}
