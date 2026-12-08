import { errorHandler } from '@motifx/core';
import { jsonSchema } from '@motifx-community/data';
import { uiLocale } from '../../core/ui-locale';
import type { ValueChangedEventArgs } from '../../parts/field/value-changed-event-args';
import type { ValidationRule } from '../../parts/validation/validation-rule';
import type { FormEditorFactory } from './form-editor-factory';
import type { FormItem } from './form-item';
import { FormLayout } from './FormLayout';

type Schema = jsonSchema.JsonSchema;
type Props = Record<string, unknown>;

/** Options of `schemaItems`. */
export interface SchemaItemsOptions {
  /**
   * Props given to the editors by their name, besides what the schema says: `{ expression: { schema: names } }` gives
   * every expression field the names it may use.
   */
  editorProps?: Readonly<Record<string, Props>>;
}

/** How a value goes between the data object and an editor that holds it another way. */
interface Way {
  toEditor: (stored: unknown) => unknown;
  toStored: (edited: unknown) => unknown;
}

/** The editor a property is edited with: its name, the props its schema gives, and the way its value goes. */
interface Pick {
  name: string;
  props: Props;
  way: Way;
}

const two = (n: number) => String(n).padStart(2, '0');

const typesOf = (schema: Schema): jsonSchema.SchemaTypeName[] => (schema.type === undefined ? [] : typeof schema.type === 'string' ? [schema.type] : [...schema.type]);

const isEmpty = (value: unknown) => value === undefined || value === null || value === '';

/**
 * A value the editor leaves empty is not written: the field is left out, or `null` where the schema allows it, so the
 * data says what the form shows and the schema checks it the same way.
 */
function plain(nullable: boolean): Way {
  return { toEditor: (stored) => stored, toStored: (edited) => (isEmpty(edited) ? (nullable ? null : undefined) : edited) };
}

/** A day is kept as its text (`2026-01-31`) and edited as a `Date` of that day. */
function dayWay(nullable: boolean): Way {
  return {
    toEditor: (stored) => {
      const m = typeof stored === 'string' ? /^(\d{4})-(\d{2})-(\d{2})$/.exec(stored) : null;
      return m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])) : null;
    },
    toStored: (edited) =>
      edited instanceof Date && !Number.isNaN(edited.getTime()) ? `${edited.getFullYear()}-${two(edited.getMonth() + 1)}-${two(edited.getDate())}` : nullable ? null : undefined,
  };
}

/** A moment is kept as its text with its offset (`2026-01-31T06:30:00.000Z`) and edited as a `Date`. */
function momentWay(nullable: boolean): Way {
  return {
    toEditor: (stored) => {
      const at = typeof stored === 'string' && stored ? new Date(stored) : null;
      return at && !Number.isNaN(at.getTime()) ? at : null;
    },
    toStored: (edited) => (edited instanceof Date && !Number.isNaN(edited.getTime()) ? edited.toISOString() : nullable ? null : undefined),
  };
}

/**
 * A value given, never shown back (`writeOnly`: a password, a key): the editor starts empty whatever the data holds, and
 * shows only what is typed in it; left empty, the field is left out, so the one who keeps the value keeps the one it had.
 */
function secretWay(): Way {
  let typed: unknown;
  return {
    toEditor: (stored) => (typed !== undefined && stored === typed ? typed : ''),
    toStored: (edited) => (typed = isEmpty(edited) ? undefined : edited),
  };
}

/** A number typed in a list of numbers: `null` for a text that is not one, which the list does not take. */
const numberOf = (text: string) => {
  const n = Number(text.trim().replace(',', '.'));
  return text.trim() && Number.isFinite(n) ? n : null;
};

/** The editor a property calls for, by its `x-editor`, its values, its type and its format; `null` for one no editor takes. */
function pick(schema: Schema, warn: (text: string) => void, path: string): Pick | null {
  const types = typesOf(schema);
  const nullable = types.includes('null');
  const kinds = types.filter((t) => t !== 'null');
  const asked = schema['x-editor'];
  const lengths = { maxLength: schema.maxLength };
  let found: Pick | null = null;
  if (kinds.length > 1) {
    warn(`${path} may be ${kinds.join(' or ')}: a form field holds one type; give it an x-editor.`);
  } else if (schema.enum) {
    found = { name: 'dropdown', props: { items: [...schema.enum] }, way: plain(nullable) };
  } else {
    switch (kinds[0]) {
      case 'boolean':
        found = { name: 'checkbox', props: {}, way: { toEditor: (v) => v === true, toStored: (v) => v === true } };
        break;
      case 'integer':
        found = { name: 'number', props: { decimals: 0, min: schema.minimum, max: schema.maximum }, way: plain(nullable) };
        break;
      case 'number':
        found = { name: 'number', props: { min: schema.minimum, max: schema.maximum }, way: plain(nullable) };
        break;
      case 'array': {
        const items = schema.items ?? {};
        const itemKinds = typesOf(items);
        if (items.enum) found = { name: 'tagbox', props: { items: [...items.enum] }, way: plain(nullable) };
        else if (itemKinds.length === 1 && itemKinds[0] === 'string') found = { name: 'tagbox', props: { items: [], acceptCustomValue: true, showDropDownButton: false }, way: plain(nullable) };
        else if (itemKinds.length === 1 && (itemKinds[0] === 'number' || itemKinds[0] === 'integer')) {
          found = { name: 'tagbox', props: { items: [], acceptCustomValue: true, showDropDownButton: false, customValue: numberOf }, way: plain(nullable) };
        } else warn(`${path} is a list of ${itemKinds.join(' or ') || 'anything'}: a form field holds a list of texts, numbers or values of an enum.`);
        break;
      }
      case 'object':
        break;
      default:
        if (schema.writeOnly === true) found = { name: 'password', props: lengths, way: secretWay() };
        else if (schema.format === 'date') found = { name: 'date', props: {}, way: dayWay(nullable) };
        else if (schema.format === 'date-time') found = { name: 'datetime', props: {}, way: momentWay(nullable) };
        else if (schema.format === 'email') found = { name: 'email', props: lengths, way: plain(nullable) };
        else if (schema.format === 'uri') found = { name: 'text', props: { ...lengths, type: 'url' }, way: plain(nullable) };
        else found = { name: 'text', props: lengths, way: plain(nullable) };
    }
  }
  if (typeof asked === 'string') {
    if (FormLayout.editors.has(asked)) return { name: asked, props: found?.props ?? {}, way: found?.way ?? plain(nullable) };
    warn(`${path} asks for the editor ${asked}, which FormLayout.editors does not have; register it with FormLayout.editors.set.`);
  }
  return found;
}

/** A problem of a value in the kit's language: the texts of the kit's own rules. */
function problemText(problem: jsonSchema.SchemaProblem): string {
  const limit = Number(problem.params.limit);
  switch (problem.code) {
    case 'required':
      return uiLocale.strings.required;
    case 'minimum':
      return uiLocale.text('tooSmall', { min: limit.toLocaleString(uiLocale.locale) });
    case 'maximum':
      return uiLocale.text('tooLarge', { max: limit.toLocaleString(uiLocale.locale) });
    case 'minLength':
      return uiLocale.text('tooShort', { min: limit, max: '' });
    case 'maxLength':
      return uiLocale.text('tooLong', { min: '', max: limit });
    case 'pattern':
      return uiLocale.strings.invalidFormat;
    case 'format':
      if (problem.params.format === 'email') return uiLocale.strings.invalidEmail;
      if (problem.params.format === 'date' || problem.params.format === 'date-time') return uiLocale.strings.invalidDate;
      return uiLocale.strings.invalidFormat;
    default:
      return uiLocale.strings.invalid;
  }
}

/**
 * The rule of a field: its value, as it is kept, checked against the property's schema by the data layer, as an
 * application or a server checks it; the first problem's text in the kit's language.
 */
function ruleOf(schema: Schema, way: Way): ValidationRule {
  let last: jsonSchema.SchemaProblem | null = null;
  return {
    type: 'custom',
    check: (edited) => {
      const stored = way.toStored(edited);
      if (stored === undefined || stored === null) return true;
      last = jsonSchema.validate(schema, stored).problems[0] ?? null;
      return !last;
    },
    message: () => (last ? problemText(last) : uiLocale.strings.invalid),
  };
}

/** An editor made from the one picked, its value taken through the way and checked with the schema. */
function factoryOf(schema: Schema, chosen: Pick, options: SchemaItemsOptions): FormEditorFactory {
  const rule = ruleOf(schema, chosen.way);
  return (given) => {
    const make = FormLayout.editors.get(chosen.name) ?? FormLayout.editors.get('text')!;
    const value = given.value as () => unknown;
    const changed = given.onValueChanged as (e: ValueChangedEventArgs<unknown>) => void;
    const own = schema['x-editorProps'];
    const props: Props = { ...given };
    for (const [key, v] of Object.entries(chosen.props)) if (v !== undefined) props[key] = v;
    Object.assign(props, options.editorProps?.[chosen.name], typeof own === 'object' && own ? own : undefined);
    props.value = () => chosen.way.toEditor(value());
    props.onValueChanged = (e: ValueChangedEventArgs<unknown>) => changed({ ...e, value: chosen.way.toStored(e.value) });
    props.rules = [...((given.rules as readonly ValidationRule[] | undefined) ?? []), rule];
    return make(props);
  };
}

function itemsOf(schema: Schema, options: SchemaItemsOptions, warn: (text: string) => void, path: string): FormItem[] {
  const required = new Set(schema.required ?? []);
  const items: FormItem[] = [];
  for (const [name, property] of Object.entries(schema.properties ?? {})) {
    const at = path ? `${path}.${name}` : name;
    // A fixed value is the data's, not the user's.
    if (property.const !== undefined) continue;
    const label = property.title ?? name;
    if (property.properties && property['x-editor'] === undefined) {
      items.push({ field: name, group: label, items: itemsOf(property, options, warn, at) });
      continue;
    }
    const chosen = pick(property, warn, at);
    if (!chosen) continue;
    items.push({
      field: name,
      label,
      helpText: property.description,
      required: required.has(name) || undefined,
      editor: factoryOf(property, chosen, options),
    });
  }
  return items;
}

/** The schemas told about, so each is told once. */
const told = new WeakSet<Schema>();

/**
 * The items of a form from a schema of its data object (the data layer's `jsonSchema` subset): a field for each
 * property, with the editor its values, type and format call for, its `title` as the label, its `description` as the
 * help text, and the same checks the data layer's `validate` makes, with the kit's texts. An object property is a group
 * that edits the object in it; a list of texts, numbers or values of an enum is a tag box; a `const` is left out. A
 * `writeOnly` text is edited masked and never shown back: the field starts empty, and left empty it is not written.
 * `x-editor` picks an editor of `FormLayout.editors` by name (`expression`, `template`, an application's own), and
 * `x-editorProps` gives it props. In development, what the schema has that the form does not read or edit is told once.
 * Make the items once: each call makes new editors.
 *
 * @example
 * <FormLayout data={this.settings} items={[...schemaItems(emailSchema, { editorProps: { template: { schema: names } } }), { button: { text: 'Save', submit: true } }]} />
 */
export function schemaItems(schema: Schema, options: SchemaItemsOptions = {}): FormItem[] {
  const said: string[] = [];
  const items = itemsOf(schema, options, (text) => said.push(text), '');
  if (!told.has(schema) && errorHandler.isDevelopment()) {
    told.add(schema);
    for (const found of jsonSchema.check(schema)) said.unshift(`${found.path.join('.')}: ${found.message}`);
    if (said.length) errorHandler.reportSuppressed('schemaItems', new Error(`schemaItems: ${said.join(' ')}`));
  }
  return items;
}
