import { createSignal, reactive } from '@motifx/core';
import { FormLayout, Panel, Slider, Stack, type FormItem } from '@motifx-community/ui';

/**
 * A form laid out by the room it is in: drag the width (wider than the page's column, it scrolls sideways). It goes from
 * one column with the labels on top to three columns with the labels beside the boxes, and the note takes the whole
 * row until there is room for it beside the others.
 */
export default function ResponsiveForm() {
  const s = reactive({ width: 900 });
  const order = reactive({ customer: 'Ada Lovelace', email: '', phone: '', city: 'İstanbul', zip: '', note: '' });
  const form = createSignal<FormLayout<typeof order> | null>(null);

  const items: FormItem[] = [
    { field: 'customer', label: 'Customer' },
    { field: 'email', label: 'Email', editor: 'email' },
    { field: 'phone', label: 'Phone' },
    { field: 'city', label: 'City' },
    { field: 'zip', label: 'Zip code' },
    { field: 'note', label: 'Note', colSpan: { xs: 'all', lg: 1 } },
  ];

  return (
    <>
      <Stack orientation="horizontal" wrap align="center" gap="md">
        <Slider label="Width" x-model={() => s.width} min={320} max={1200} step={10} style="inline-size: 16rem" />
        <output class="form-breakpoint">{() => `${s.width} px, the form at ${form.value?.breakpoint ?? '…'}`}</output>
      </Stack>
      <Panel scrollable="horizontal" text="Responsive form" style="inline-size: 100%">
        <Panel variant="outline" padding="sm" class="form-responsive" style={() => `inline-size: ${s.width}px`}>
          <FormLayout data={order} items={items} columns={{ xs: 1, md: 2, lg: 3 }} labelMode={{ xs: 'top', lg: 'side' }} ref={(f: FormLayout<typeof order>) => (form.value = f)} />
        </Panel>
      </Panel>
    </>
  );
}
