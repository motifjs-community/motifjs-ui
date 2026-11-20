import { reactive, untracked } from '@motifx/core';
import { PERSON_GROUPS, samplePeople } from '../data/sample-people';
import type { Person } from './person';
import type { PersonGroup } from './person-group';

/** The address book: the groups, the contacts, the group and the contact shown. */
export class PeopleModel {
    readonly groups = reactive(PERSON_GROUPS.map(g => ({ ...g })));
    readonly people = reactive(samplePeople());
    readonly state = reactive({
        group: 'all',
        selected: null as number | null,
        query: ''
    });
    nextId = 100;

    constructor() {
        this.recount();
        this.state.selected = this.list[0]?.id ?? null;
    }

    get selected(): Person | null {
        const id = this.state.selected;
        return id === null ? null : (untracked(() => this.people.find(p => p.id === id)) ?? null);
    }

    /** The list shown. It follows the list's key; whoever reads its fields follows them. */
    get group(): PersonGroup | undefined {
        const key = this.state.group;
        return untracked(() => this.groups.find(g => g.key === key));
    }

    get list(): Person[] {
        const s = this.state;
        const q = s.query.trim().toLowerCase();
        return this.people
            .filter(p => this.inGroup(p, s.group) && (!q || p.name.toLowerCase().includes(q) || p.email.toLowerCase().includes(q) || p.company.toLowerCase().includes(q)))
            .sort((a, b) => a.name.localeCompare(b.name));
    }

    inGroup(p: Person, group: string): boolean {
        if (group === 'all') return true;
        if (group === 'favorites') return p.favorite;
        return p.groups.includes(group);
    }

    byEmail(email: string): Person | undefined {
        return this.people.find(p => p.email === email);
    }

    openGroup(key: string): void {
        this.state.group = key;
        this.state.selected = untracked(() => this.list[0]?.id ?? null);
    }

    blank(): Person {
        return { id: 0, name: '', email: '', phone: '', title: '', company: '', department: '', city: '', birthday: null, notes: '', status: 'offline', favorite: false, groups: [] };
    }

    add(values: Person): Person {
        const group = this.state.group;
        const groups = group !== 'all' && group !== 'favorites' && !values.groups.includes(group) ? [...values.groups, group] : values.groups;
        this.people.push({ ...values, id: this.nextId++, groups, favorite: values.favorite || group === 'favorites' });
        const p = this.people[this.people.length - 1];
        this.recount();
        this.state.selected = p.id;
        return p;
    }

    update(p: Person, values: Person): void {
        Object.assign(p, { ...values, id: p.id });
        this.recount();
    }

    /** Removes the contacts; returns what brings them back. */
    remove(list: Person[]): () => void {
        const shown = untracked(() => this.list);
        const last = Math.max(...list.map(p => shown.indexOf(p)));
        const next = shown.slice(last + 1).find(p => !list.includes(p)) ?? [...shown].reverse().find(p => !list.includes(p));
        const removed = list.map(p => ({ p, at: this.people.indexOf(p) }));
        for (const p of list) this.people.splice(this.people.indexOf(p), 1);
        this.recount();
        this.state.selected = next?.id ?? null;
        return () => {
            removed.sort((a, b) => a.at - b.at).forEach(x => this.people.splice(x.at, 0, x.p));
            this.recount();
        };
    }

    toggleFavorite(p: Person): void {
        p.favorite = !p.favorite;
        this.recount();
    }

    recount(): void {
        untracked(() => {
            for (const g of this.groups) {
                const n = this.people.filter(p => this.inGroup(p, g.key)).length;
                if (g.count !== n) g.count = n;
            }
        });
    }
}
