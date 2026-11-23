/** The item whose problems are found: they carry its id and its name. */
export interface CheckedItem {
    id: string;
    name: string;
}

/** `id`, or `id` with a number after it when a problem found before has it: rows of the Errors panel are told apart by it. */
export function freeProblemId(taken: Set<string>, id: string): string {
    let free = id;
    for (let n = 2; taken.has(free); n++) free = `${id}#${n}`;
    taken.add(free);
    return free;
}
