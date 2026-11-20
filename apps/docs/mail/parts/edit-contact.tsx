import { reactive, type ComponentBase } from '@motifx/core';
import { FormLayout, MxForm, TagBox, type FormItem } from '@motifx-community/ui';
import { PersonAddIcon } from '../icons';
import type { Person } from '../model/person';
import type { PersonGroup } from '../model/person-group';

/**
 * Edits a contact in a modal window, on a copy: the values when the user saves (the form checks them first), or `null`
 * when the window is closed.
 */
export async function editContact(host: ComponentBase, person: Person, groups: readonly PersonGroup[], title: string): Promise<Person | null> {
    const data = reactive<Person>({ ...person, groups: [...person.groups] });
    const form = new MxForm({ title, icon: PersonAddIcon, width: '40rem' });
    const items: FormItem[] = [
        { field: 'name', label: '&Name', required: true, colSpan: 'all' },
        { field: 'email', label: '&Email', editor: 'email', required: true },
        { field: 'phone', label: '&Phone', editorProps: { type: 'tel' } },
        { field: 'title', label: 'Job &title' },
        { field: 'company', label: '&Company' },
        { field: 'department', label: '&Department' },
        { field: 'city', label: 'C&ity' },
        { field: 'birthday', label: '&Birthday', editor: 'date' },
        {
            field: 'groups',
            label: '&Groups',
            editor: props => new TagBox<PersonGroup, string>(props),
            editorProps: { items: groups.filter(g => g.key !== 'all' && g.key !== 'favorites'), textField: 'name', valueField: 'key' }
        },
        { field: 'favorite', label: 'In &favorites', editor: 'switch' },
        { field: 'notes', label: 'N&otes', editor: 'textarea', colSpan: 'all' },
        { button: { text: 'Save', tone: 'accent', variant: 'solid', submit: true } }
    ];
    let saved = false;
    form.content = (
        <FormLayout
            data={data}
            columns={2}
            items={items}
            onValidSubmit={() => {
                saved = true;
                form.close('ok');
            }}
        />
    );
    await form.showDialog(host);
    return saved ? { ...data, groups: [...data.groups] } : null;
}
