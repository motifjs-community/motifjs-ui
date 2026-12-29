import { ApiTable, Code, Example, Rich, Section } from '../../shared/doc';
import { sources } from '../../shared/sources';
import CustomerForm from './examples/CustomerForm';
import MinWidthForm from './examples/MinWidthForm';
import ResponsiveForm from './examples/ResponsiveForm';

const code = sources(import.meta.glob('./examples/*', { query: '?raw', import: 'default', eager: true }));

export default function FormLayoutPage() {
  return (
    <>
      <p class="lead">
        <Rich text="Arranges the fields of a data object on a grid. Each field gets an editor, chosen by name or by the type of its value, with two-way binding to the object. Groups, column spans and buttons organize the layout, and submitting the form validates every field first." />
      </p>

      <Section anchor="import" title="Import">
        <Code
          code={`
import { FormLayout, type FormItem } from '@motifx-community/ui';
`}
        />
      </Section>

      <Section anchor="form" title="Form bound to an object">
        <p>
          <Rich text="The items of a row share lines: the labels sit on one line, at its bottom when one of them takes two lines, and every box, check box, switch and button of the row starts on the line under it. A field's help text or error stays under its own box." />
        </p>
        <Example files={code('CustomerForm.tsx')} stack>
          <CustomerForm />
        </Example>
      </Section>

      <Section anchor="editors" title="Editors">
        <p>
          <Rich text="Editors by name: `text`, `password`, `email`, `textarea`, `number`, `date`, `datetime`, `time`, `checkbox`, `switch`, `dropdown`, `tagbox`, `combobox`, `lookup`, `radio`, `slider`, `expression` and `template` (an ExpressionEditor for an expression or a template). If you omit the name, the value determines the editor: a number uses NumberBox, a boolean uses CheckBox, a Date uses DateBox, and anything else uses TextBox. `editorProps` are passed to the editor. Register custom editors once:" />
        </p>
        <Code
          code={`
FormLayout.editors.set('color', (props) => new ColorPicker(props));
{ field: 'tint', label: 'Tint', editor: 'color' }
`}
        />
      </Section>

      <Section anchor="objects" title="Objects in groups">
        <p>
          <Rich text="A group with a `field` edits the object in that field of the data: its items are the object's fields. The object is made when one of them is changed, `onFieldChanged` gives the field by its path, and `editorOf('address.city')` finds its editor." />
        </p>
        <Code
          code={`
{ group: 'Address', field: 'address', columns: 2, items: [{ field: 'city', label: 'City' }, { field: 'zip', label: 'Zip' }] }
`}
        />
      </Section>

      <Section anchor="responsive" title="Responsive forms">
        <p>
          <Rich text="`columns`, `minColumnWidth`, `labelMode`, an item's `colSpan` and a group's or a tab's `columns` also take values per breakpoint of the room the form is laid out in: `columns={{ xs: 1, md: 2, lg: 3 }}`, `labelMode={{ xs: 'top', lg: 'side' }}`. A value holds from its breakpoint up to the next one given. The breakpoints and how they are measured are those of the [layout containers](/layout#responsive)." />
        </p>
        <p>
          <Rich text="`minColumnWidth` lays out as many columns as fit, each at least that wide, and with `columns` given never more than that many. Groups and tabs without `columns` do the same in their own width. An item whose `colSpan` is more than the columns there are takes the whole row." />
        </p>
        <p>
          <Rich text="A group or a tab takes `columns` of its own. Without them, one across the whole row has the columns of the form (or of the group it is in), and a group with a `colSpan` has as many as it spans." />
        </p>
        <Example files={code('ResponsiveForm.tsx')} stack>
          <ResponsiveForm />
        </Example>
        <Example files={code('MinWidthForm.tsx')} stack>
          <MinWidthForm />
        </Example>
      </Section>

      <Section anchor="schema" title="From a schema">
        <p>
          <Rich text="`schemaItems` makes the items from a schema of the data object, and the same schema checks the value: see [FormLayout: From a schema](/formlayout/schema)." />
        </p>
      </Section>

      <Section anchor="api" title="API reference">
        <h3>
          <Rich text="Props" />
        </h3>
        <ApiTable
          head={['Prop', 'Type', 'Default', 'Description']}
          rows={[
            ['data', '`Bind<T | null>`', '—', 'The object the editors display and change.'],
            ['items', '`Bind<readonly FormItem[]>`', '`[]`', 'The form items. A function is tracked.'],
            ['columns', '`Bind<Responsive<number>>`', '`1`', 'The number of grid columns; with `minColumnWidth` and no `columns`, as many as fit. See [Responsive forms](#responsive).'],
            ['minColumnWidth', '`Bind<Responsive<string>>`', '—', 'As many columns as fit, each at least this wide, and no more than `columns` when it is given. Also in groups and tabs without `columns`.'],
            ['labelMode', '`Bind<Responsive<FieldLabelMode>>`', "`'top'`", 'Passed to every editor.'],
            ['readOnly', '`Bind<boolean>`', '`false`', 'Makes every editor read-only.'],
            ['onValidSubmit(e) / onInvalidSubmit(e)', '', '', 'Occurs when the form is submitted and valid (`{ data, event }`) or submitted and invalid (`{ valid, invalid }`).'],
          ]}
        />
        <h3>
          <Rich text="FormItem" />
        </h3>
        <ApiTable
          head={['Field', 'Description']}
          rows={[
            ['field, label, editor, editorProps', 'The property, its label, its editor and the editor\'s props.'],
            ['required, rules, helpText, enabled, readOnly, visible', 'Passed to the editor, each as a value or a function. `visible` hides the item.'],
            ['colSpan', 'The number of columns it spans. Use `\'all\'` for the whole row. Also per breakpoint: `{ xs: \'all\', md: 1 }`.'],
            ['group, items, columns', 'A labeled group. `columns` is its own number of columns, also per breakpoint; without it, the columns of the form around it, or as many as its `colSpan`. With a `field`, its items edit the object in that field.'],
            ['button', 'Button props. `submit: true` submits the form.'],
            ['template', 'Any component created for this item.'],
          ]}
        />
        <h3>
          <Rich text="Members" />
        </h3>
        <ApiTable
          head={['Member', 'Description']}
          rows={[
            ['validate(), resetValidation(), submit()', 'Validates every field, clears the results, and submits the form.'],
            ['editorOf(field)', 'The editor of a field; of a field in a group\'s object by its path (`address.city`).'],
            ['refresh()', 'Your data object and items can be plain or reactive, and the form reads them as they are. After changing them in place, call `refresh()`. Every editor re-reads its value, items re-read their text and states, and added or removed items redraw the form.'],
            ['refreshField(field)', 'Re-reads one field of the data object after it has been changed in place.'],
            ['validationGroup, isValid', 'The validation group of the fields.'],
            ['breakpoint', 'The breakpoint of the room the form is laid out in, by which its values per breakpoint are picked.'],
            ['FormLayout.editors', 'The editors registered by name.'],
          ]}
        />
      </Section>
    </>
  );
}
