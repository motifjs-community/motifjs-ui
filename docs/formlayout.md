# FormLayout

> Navigation · @motifx-community/ui 0.1.0-beta.28

Arranges the fields of a data object on a grid. Each field gets an editor, chosen by name or by the type of its value, with two-way binding to the object. Groups, column spans and buttons organize the layout, and submitting the form validates every field first.

## Import

```tsx
import { FormLayout, type FormItem } from '@motifx-community/ui';
```

## Form bound to an object

The items of a row share lines: the labels sit on one line, at its bottom when one of them takes two lines, and every box, check box, switch and button of the row starts on the line under it. A field's help text or error stays under its own box.

```tsx
import { reactive } from '@motifx/core';
import { FormLayout, type FormItem } from '@motifx-community/ui';

const countries = [
  { value: 'TR', text: 'Türkiye' },
  { value: 'DE', text: 'Germany' },
  { value: 'FR', text: 'France' },
];

/** The fields of a customer on two columns: editors by name or by value, a group, a field shown on a condition, a Save button that checks first. */
export default function CustomerForm() {
  const customer = reactive({
    name: 'Ada Lovelace',
    email: '',
    phone: '',
    birthday: null as Date | null,
    country: 'TR' as string | null,
    city: 'İstanbul',
    vip: false,
    credit: 1000,
    note: '',
  });
  const s = reactive({ result: '' });

  const items: FormItem[] = [
    { field: 'name', label: '&Name', required: true },
    { field: 'email', label: 'Email', editor: 'email', required: true },
    { field: 'phone', label: 'Phone', editorProps: { mask: '(000) 000 00 00', type: 'tel' } },
    { field: 'birthday', label: 'Birthday', editor: 'date', editorProps: { max: new Date() } },
    {
      group: 'Address',
      columns: 2,
      items: [
        { field: 'country', label: 'Country', editor: 'dropdown', editorProps: { items: countries } },
        { field: 'city', label: 'City' },
      ],
    },
    { field: 'vip', label: 'VIP customer', editor: 'switch' },
    { field: 'credit', label: 'Credit limit', editorProps: { format: { style: 'currency', currency: 'TRY' }, min: 0 }, visible: () => customer.vip },
    { field: 'note', label: 'Note', editor: 'textarea', colSpan: 'all' },
    { button: { text: 'Save', tone: 'accent', submit: true } },
  ];

  return (
    <>
      <FormLayout
        data={customer}
        columns={2}
        items={items}
        onValidSubmit={() => (s.result = `Saved ${customer.name}.`)}
        onInvalidSubmit={(e) => (s.result = `${e.invalid.length} field(s) to fix.`)}
      />
      <output class="fl-result">{() => s.result}</output>
      <output class="fl-data">{() => `${customer.name} · ${customer.email || '—'} · ${customer.city} · vip: ${customer.vip}`}</output>
    </>
  );
}
```

## Editors

Editors by name: `text`, `password`, `email`, `textarea`, `number`, `date`, `datetime`, `time`, `checkbox`, `switch`, `dropdown`, `tagbox`, `combobox`, `lookup`, `radio`, `slider`, `expression` and `template` (an ExpressionEditor for an expression or a template). If you omit the name, the value determines the editor: a number uses NumberBox, a boolean uses CheckBox, a Date uses DateBox, and anything else uses TextBox. `editorProps` are passed to the editor. Register custom editors once:

```tsx
FormLayout.editors.set('color', (props) => new ColorPicker(props));
{ field: 'tint', label: 'Tint', editor: 'color' }
```

## Objects in groups

A group with a `field` edits the object in that field of the data: its items are the object's fields. The object is made when one of them is changed, `onFieldChanged` gives the field by its path, and `editorOf('address.city')` finds its editor.

```tsx
{ group: 'Address', field: 'address', columns: 2, items: [{ field: 'city', label: 'City' }, { field: 'zip', label: 'Zip' }] }
```

## Responsive forms

`columns`, `minColumnWidth`, `labelMode`, an item's `colSpan` and a group's or a tab's `columns` also take values per breakpoint of the room the form is laid out in: `columns={{ xs: 1, md: 2, lg: 3 }}`, `labelMode={{ xs: 'top', lg: 'side' }}`. A value holds from its breakpoint up to the next one given. The breakpoints and how they are measured are those of the [layout containers](layout.md#responsive).

`minColumnWidth` lays out as many columns as fit, each at least that wide, without measuring anything: with `columns` given, never more than that many.

```tsx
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
```

## From a schema

`schemaItems` makes the items from a schema of the data object, and the same schema checks the value: see [FormLayout: From a schema](formlayout-schema.md).

## API reference

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `data` | `Bind<T \| null>` | — | The object the editors display and change. |
| `items` | `Bind<readonly FormItem[]>` | `[]` | The form items. A function is tracked. |
| `columns` | `Bind<Responsive<number>>` | `1` | The number of grid columns. See [Responsive forms](#responsive). |
| `minColumnWidth` | `Bind<Responsive<string>>` | — | As many columns as fit, each at least this wide, and no more than `columns` when it is given. |
| `labelMode` | `Bind<Responsive<FieldLabelMode>>` | `'top'` | Passed to every editor. |
| `readOnly` | `Bind<boolean>` | `false` | Makes every editor read-only. |
| `onValidSubmit(e) / onInvalidSubmit(e)` |  |  | Occurs when the form is submitted and valid (`{ data, event }`) or submitted and invalid (`{ valid, invalid }`). |

### FormItem

| Field | Description |
| --- | --- |
| `field, label, editor, editorProps` | The property, its label, its editor and the editor's props. |
| `required, rules, helpText, enabled, readOnly, visible` | Passed to the editor, each as a value or a function. `visible` hides the item. |
| `colSpan` | The number of columns it spans. Use `'all'` for the whole row. Also per breakpoint: `{ xs: 'all', md: 1 }`. |
| `group, items, columns` | A labeled group with its own columns, also per breakpoint. With a `field`, its items edit the object in that field. |
| `button` | Button props. `submit: true` submits the form. |
| `template` | Any component created for this item. |

### Members

| Member | Description |
| --- | --- |
| `validate(), resetValidation(), submit()` | Validates every field, clears the results, and submits the form. |
| `editorOf(field)` | The editor of a field; of a field in a group's object by its path (`address.city`). |
| `refresh()` | Your data object and items can be plain or reactive, and the form reads them as they are. After changing them in place, call `refresh()`. Every editor re-reads its value, items re-read their text and states, and added or removed items redraw the form. |
| `refreshField(field)` | Re-reads one field of the data object after it has been changed in place. |
| `validationGroup, isValid` | The validation group of the fields. |
| `breakpoint` | The breakpoint of the room the form is laid out in, by which its values per breakpoint are picked. |
| `FormLayout.editors` | The editors registered by name. |

## Feedback

Loading issues…
