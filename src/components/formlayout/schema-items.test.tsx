import { Component, errorHandler, reactive } from '@motifx/core';
import { jsonSchema } from '@motifx-community/data';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { mountHost, tick } from '../../../tests/helpers';
import { uiLocale } from '../../core/ui-locale';
import { CheckBox } from '../checkbox/CheckBox';
import { DateBox } from '../datebox/DateBox';
import { DropDown } from '../dropdown/DropDown';
import { ExpressionEditor } from '../expressioneditor/ExpressionEditor';
import { NumberBox } from '../numberbox/NumberBox';
import { TagBox } from '../tagbox/TagBox';
import { TextBox } from '../textbox/TextBox';
import { FormLayout } from './FormLayout';
import { schemaItems } from './schema-items';

let hosts: Component[] = [];

afterEach(async () => {
  for (const host of hosts.splice(0)) if (!host.isDisposed) await host.dispose();
  document.body.innerHTML = '';
  await uiLocale.use('en');
  vi.restoreAllMocks();
});

function page(...children: Parameters<typeof mountHost>) {
  const host = mountHost(...children);
  hosts.push(host);
  return host;
}

async function settle(rounds = 8) {
  for (let i = 0; i < rounds; i++) await tick();
}

function type(input: HTMLInputElement, text: string) {
  input.value = text;
  input.dispatchEvent(new InputEvent('input', { bubbles: true }));
}

const email: jsonSchema.JsonSchema = {
  type: 'object',
  required: ['account', 'to', 'subject'],
  properties: {
    kind: { const: 'email' },
    account: { type: 'string', title: 'Account', description: 'An account the server knows.', minLength: 3 },
    to: { type: 'array', title: 'To', items: { type: 'string', format: 'email' } },
    subject: { type: 'string', title: 'Subject', 'x-editor': 'template' },
    priority: { type: 'string', title: 'Priority', enum: ['low', 'normal', 'high'] },
    retries: { type: 'integer', title: 'Retries', minimum: 0, maximum: 5 },
    urgent: { type: 'boolean', title: 'Urgent' },
    sendOn: { type: ['string', 'null'], title: 'Send on', format: 'date' },
    code: { type: 'string', title: 'Code', pattern: '^[A-Z]{2}\\d+$' },
    address: {
      type: 'object',
      title: 'Address',
      required: ['city'],
      properties: { city: { type: 'string', title: 'City' }, zip: { type: 'string', title: 'Zip', maxLength: 5 } },
    },
  },
};

describe('schemaItems', () => {
  it('makes a field for each property, with the editor its values, type and format call for', async () => {
    const data = reactive({ kind: 'email', account: 'sales', subject: 'Order {{ item.id }}', retries: 1, sendOn: '2026-03-10' } as Record<string, unknown>);
    let form!: FormLayout<typeof data>;
    page(<FormLayout ref={(f: FormLayout<typeof data>) => (form = f)} data={data} items={schemaItems(email, { editorProps: { template: { schema: { item: '{ id: number }' } } } })} />);
    await settle();

    expect(form.editorOf('kind')).toBeUndefined();
    expect(form.editorOf('account')).toBeInstanceOf(TextBox);
    expect(form.editorOf('to')).toBeInstanceOf(TagBox);
    expect(form.editorOf('priority')).toBeInstanceOf(DropDown);
    expect(form.editorOf('retries')).toBeInstanceOf(NumberBox);
    expect(form.editorOf('urgent')).toBeInstanceOf(CheckBox);
    expect(form.editorOf('sendOn')).toBeInstanceOf(DateBox);
    const subject = form.editorOf('subject') as ExpressionEditor;
    expect(subject).toBeInstanceOf(ExpressionEditor);
    expect(subject.template).toBe(true);
    expect(subject.problems).toEqual([]);
    expect(form.editorOf('address.city')).toBeInstanceOf(TextBox);

    const account = form.editorOf('account') as TextBox;
    expect(account.label).toBe('Account');
    expect(account.helpText).toBe('An account the server knows.');
    expect(account.required).toBe(true);
    expect((form.editorOf('retries') as NumberBox).decimals).toBe(0);
    expect(form.element.querySelector('legend')!.textContent).toBe('Address');

    // A day is kept as its text and edited as a Date.
    const sendOn = form.editorOf('sendOn') as DateBox;
    expect(sendOn.value).toEqual(new Date(2026, 2, 10));
  });

  it('writes what the user changes as the schema keeps it, an object field in its object', async () => {
    const data = reactive({ account: 'sales' } as Record<string, unknown>);
    let form!: FormLayout<typeof data>;
    page(<FormLayout ref={(f: FormLayout<typeof data>) => (form = f)} data={data} items={schemaItems(email)} onFieldChanged={(e) => changed.push(e.field)} />);
    const changed: string[] = [];
    await settle();

    type((form.editorOf('address.city') as TextBox).inputPart.element, 'İzmir');
    expect(data.address).toEqual({ city: 'İzmir' });
    expect(changed).toEqual(['address.city']);
    type((form.editorOf('account') as TextBox).inputPart.element, '');
    expect(data.account).toBeUndefined();
    (form.editorOf('sendOn') as unknown as { commit(v: Date | null): void }).commit(new Date(2026, 0, 31));
    expect(data.sendOn).toBe('2026-01-31');
    (form.editorOf('sendOn') as unknown as { commit(v: Date | null): void }).commit(null);
    expect(data.sendOn).toBeNull();
    // A field the user emptied is not there for the schema either.
    expect(jsonSchema.validate(email, { ...data, to: [], subject: 'x' }).problems.map((p) => `${p.code}@${p.path.join('.')}`)).toEqual(['required@account']);
  });

  it('edits a writeOnly text masked, never shows the value it holds, and leaves it out when left empty', async () => {
    const connection: jsonSchema.JsonSchema = {
      type: 'object',
      properties: { user: { type: 'string' }, password: { type: 'string', title: 'Password', writeOnly: true, minLength: 4 } },
    };
    const data = reactive({ user: 'ada', password: 'saved-secret' } as Record<string, unknown>);
    let form!: FormLayout<typeof data>;
    page(<FormLayout ref={(f: FormLayout<typeof data>) => (form = f)} data={data} items={schemaItems(connection)} />);
    await settle();

    const password = form.editorOf('password') as TextBox;
    expect(password).toBeInstanceOf(TextBox);
    expect(password.type).toBe('password');
    expect(password.value).toBe('');
    expect(password.inputPart.element.value).toBe('');
    expect(form.element.innerHTML).not.toContain('saved-secret');

    type(password.inputPart.element, 'new-secret');
    await settle();
    expect(data.password).toBe('new-secret');
    expect(password.inputPart.element.value).toBe('new-secret');
    type(password.inputPart.element, 'abc');
    await settle();
    expect((await form.validate({ focus: false })).valid).toBe(false);
    expect((password as unknown as { validationMessage: string }).validationMessage).toBe('Enter at least 4 characters.');
    type(password.inputPart.element, '');
    await settle();
    expect(data.password).toBeUndefined();
    expect('password' in data && data.password !== undefined).toBe(false);
  });

  it('checks each field as the data layer does, with the texts of the kit', async () => {
    const data = reactive({ account: 'ab', to: ['ada@example.com', 'nope'], subject: 's', code: 'tr1', retries: 9, address: { zip: '123456' } } as Record<string, unknown>);
    let form!: FormLayout<typeof data>;
    page(<FormLayout ref={(f: FormLayout<typeof data>) => (form = f)} data={data} items={schemaItems(email)} />);
    await settle();

    const result = await form.validate({ focus: false });
    expect(result.valid).toBe(false);
    const message = (field: string) => (form.editorOf(field) as unknown as { validationMessage: string }).validationMessage;
    expect(message('account')).toBe('Enter at least 3 characters.');
    expect(message('to')).toBe('Enter a valid email address.');
    expect(message('code')).toBe('The value is not in the expected format.');
    // The number box's own bounds come first.
    expect(message('retries')).toBe('Enter a value from 0 to 5.');
    expect(message('address.city')).toBe('This field is required.');
    expect(message('address.zip')).toBe('Enter at most 5 characters.');
    expect(message('subject')).toBe('');

    await uiLocale.use('tr');
    await settle();
    expect(message('account')).not.toBe('Enter at least 3 characters.');
  });

  it('tells in development, once, what the schema has that the form does not read or edit', async () => {
    const told = vi.spyOn(errorHandler, 'reportSuppressed').mockImplementation(() => {});
    vi.spyOn(errorHandler, 'isDevelopment').mockReturnValue(true);
    const odd = {
      type: 'object',
      additionalProperties: false,
      properties: {
        mixed: { type: ['string', 'number'] },
        rows: { type: 'array', items: { type: 'object' } },
        custom: { type: 'string', 'x-editor': 'color' },
        fine: { type: 'string' },
      },
    } as jsonSchema.JsonSchema;
    const items = schemaItems(odd);
    schemaItems(odd);
    expect(items.map((item) => item.field)).toEqual(['custom', 'fine']);
    expect(told).toHaveBeenCalledTimes(1);
    const text = (told.mock.calls[0][1] as Error).message;
    expect(text).toContain('additionalProperties is not read');
    expect(text).toContain('mixed may be string or number');
    expect(text).toContain('rows is a list of object');
    expect(text).toContain('custom asks for the editor color');
  });
});
