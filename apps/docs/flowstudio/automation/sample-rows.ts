import { expression } from '@motifx-community/data';

/** How many rows a query gives in the studio, in place of its database's. */
const ROWS = 3;

const PEOPLE = [
    { name: 'Elif Kaya', email: 'elif.kaya@example.com' },
    { name: 'Tom Baker', email: 'tom.baker@example.com' },
    { name: 'Mira Novak', email: 'mira.novak@example.com' }
];
const DAY = 86_400_000;

/** A text of a field, by what its name says it is. */
function textOf(field: string, row: number): string {
    const person = PEOPLE[row % PEOPLE.length];
    const name = field.toLowerCase();
    if (name.includes('email') || name.includes('mail')) return person.email;
    if (/name|customer|person|member|author|user|assignee/.test(name)) return person.name;
    return `${field.replaceAll('_', ' ')} ${row + 1}`;
}

/** A value of a field in a row: the same one each time, for the same type, name, row and moment. */
function valueOf(type: expression.Type, field: string, row: number, now: Date): unknown {
    switch (type.name) {
        case 'number':
            return /(^|_)id$/i.test(field) ? 1001 + row : (row + 1) * 4;
        case 'text':
            return textOf(field, row);
        case 'boolean':
            return row % 2 === 0;
        case 'date': {
            const at = new Date(now.getTime() - (10 + row * 3) * DAY);
            return new expression.Day(at.getUTCFullYear(), at.getUTCMonth() + 1, at.getUTCDate());
        }
        case 'datetime':
            return new Date(now.getTime() - (10 + row * 3) * DAY);
        case 'list':
            return [valueOf(type.item, field, row, now)];
        case 'object':
            return Object.fromEntries(Object.entries(type.fields).map(([name, inner]) => [name, valueOf(inner, name, row, now)]));
        case 'null':
            return null;
        default:
            return textOf(field, row);
    }
}

/**
 * Rows of the type a query gives, made up for a run in the studio: a few people, ids and numbers, and days a while before
 * `now`. They are the same each time, whatever the filters of the query are.
 */
export function sampleRows(row: expression.Type, now: Date): unknown[] {
    return Array.from({ length: ROWS }, (_, k) => valueOf(row, '', k, now));
}
