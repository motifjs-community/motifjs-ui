import { reactive } from '@motifx/core';
import { Button, CheckBox, DropDown, Stack, TextBox, type StackAlign } from '@motifx-community/ui';

const ALIGNS: StackAlign[] = ['control', 'center', 'end'];

/** A row of fields, a check box and a button on the controls' line, and the same row aligned in the middle or at the end. */
export default function ControlLine() {
  const s = reactive({ align: 'control' as StackAlign, help: true });
  return (
    <>
      <Stack orientation="horizontal" wrap align="center" role="group" aria-label="Align">
        {ALIGNS.map((a) => (
          <Button key={a} text={a} size="sm" variant={() => (s.align === a ? 'solid' : 'ghost')} aria-pressed={() => s.align === a} onclick={() => (s.align = a)} />
        ))}
        <Button text="help text" size="sm" toggle x-model={() => s.help} variant="outline" />
      </Stack>
      <Stack orientation="horizontal" gap="sm" align={() => s.align}>
        <TextBox label="Customer" placeholder="Name or city" helpText={() => (s.help ? 'Two letters at least' : '')} grow />
        <DropDown label="Status" items={['Open', 'Shipped', 'Closed']} value="Open" />
        <CheckBox label="Archived too" />
        <Button text="Search" />
      </Stack>
    </>
  );
}
