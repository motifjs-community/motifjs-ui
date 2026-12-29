import { reactive } from '@motifx/core';
import { FormLayout, Panel, Slider, type FormItem } from '@motifx-community/ui';

/**
 * As many columns as fit, each at least 14rem wide: drag the width. The group takes the whole row and fits its own
 * columns in it by the same measure. The note spans two columns, or the one there is.
 */
export default function MinWidthForm() {
  const s = reactive({ width: 900 });
  const order = reactive({ customer: 'Ada Lovelace', email: '', phone: '', note: '', address: { street: '', city: 'İstanbul', zip: '' } });

  const items: FormItem[] = [
    { field: 'customer', label: 'Customer' },
    { field: 'email', label: 'Email', editor: 'email' },
    { field: 'phone', label: 'Phone' },
    { field: 'note', label: 'Note', colSpan: 2 },
    {
      group: 'Address',
      field: 'address',
      items: [
        { field: 'street', label: 'Street' },
        { field: 'city', label: 'City' },
        { field: 'zip', label: 'Zip code' },
      ],
    },
  ];

  return (
    <>
      <Slider label="Width" x-model={() => s.width} min={280} max={1200} step={10} style="inline-size: 16rem" />
      <Panel scrollable="horizontal" text="Form with a minimum column width" style="inline-size: 100%">
        <Panel variant="outline" padding="sm" class="form-min-width" style={() => `inline-size: ${s.width}px`}>
          <FormLayout data={order} items={items} minColumnWidth="14rem" />
        </Panel>
      </Panel>
    </>
  );
}
